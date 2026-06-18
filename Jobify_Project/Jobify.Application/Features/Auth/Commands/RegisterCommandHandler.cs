using MediatR;
using Jobify.Domain.Entities;
using Jobify.Domain.Enums;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Application.Features.Auth.Commands;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, int>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAuthService _authService;

    public RegisterCommandHandler(IUnitOfWork unitOfWork, IAuthService authService)
    {
        _unitOfWork = unitOfWork;
        _authService = authService;
    }

    public async Task<int> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var existingUser = await _unitOfWork.Users.FindAsync(u => u.Email == request.Email);
        if (existingUser.Any())
            throw new Exception("Email already exists");

        var user = new User
        {
            FullName = request.FullName,
            Email = request.Email,
            PasswordHash = _authService.HashPassword(request.Password),
            AccountType = request.UserAccountType, // زي ماهي، منغير علامات

            // هنا بقى UserAccountType
            CreatedAt = DateTime.UtcNow
        };

        await _unitOfWork.Users.AddAsync(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        if (request.UserAccountType == AccountType.JobSeeker)
        {
            var jobSeeker = new JobSeeker
            {
                UserId = user.Id,
                Phone = request.Phone,
                Title = request.Title,
                CreatedAt = DateTime.UtcNow
            };
            await _unitOfWork.JobSeekers.AddAsync(jobSeeker);
        }
        else if (request.UserAccountType == AccountType.Company)
        {
            var company = new Company
            {
                UserId = user.Id,
                CompanyName = request.CompanyName!,
                Website = request.Website,
                CreatedAt = DateTime.UtcNow
            };
            await _unitOfWork.Companies.AddAsync(company);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return user.Id;
    }
}