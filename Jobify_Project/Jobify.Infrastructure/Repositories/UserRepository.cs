using Microsoft.EntityFrameworkCore;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Infrastructure.Data.Context;

namespace Jobify.Infrastructure.Repositories;

public class UserRepository : GenericRepository<User>, IUserRepository
{
    private readonly ApplicationDbContext _context;

    public UserRepository(ApplicationDbContext context) : base(context)
    {
        _context = context;
    }

    public async Task<User?> GetUserByEmailAsync(string email)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email);
    }

    public async Task<bool> IsEmailUniqueAsync(string email)
    {
        return !await _context.Users.AnyAsync(u => u.Email == email);
    }

    public async Task<User?> GetUserWithDetailsAsync(int userId)
    {
        return await _context.Users
            .Include(u => u.JobSeeker)
            .Include(u => u.Company)
            .FirstOrDefaultAsync(u => u.Id == userId);
    }
}