using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Jobify.Application.Common.Interfaces;
using Jobify.Infrastructure.Data.Context;
using Jobify.Infrastructure.Repositories;
using Jobify.Infrastructure.Identity;
using Jobify.Infrastructure.Services.AI;
using Jobify.Infrastructure.Services.FileStorage;
using Jobify.Infrastructure.Services.PDF;

namespace Jobify.Infrastructure.Extensions;

public static class ServiceRegistration
{
    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
    {
        // Register DbContext
        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseSqlServer(configuration.GetConnectionString("DefaultConnection")));

        // Register Repositories
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<ICVRepository, CVRepository>();
        services.AddScoped<IInterviewRepository, InterviewRepository>();

        // Register Identity Services
        services.AddScoped<IAuthService, AuthService>();
        services.AddSingleton<JwtSettings>(); // أو Scoped حسب الاستخدام

        // Register AI Services
        services.AddHttpClient<ICVAnalyzerService, CVAnalyzerService>();
        services.AddHttpClient<IInterviewService, InterviewService>();

        // Register File Storage
        services.AddScoped<IFileStorageService, FileStorageService>();

        // Register PDF Generator
        services.AddScoped<IPDFGeneratorService, PDFGeneratorService>();

        return services;
    }
}