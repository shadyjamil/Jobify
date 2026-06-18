using Microsoft.EntityFrameworkCore;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Infrastructure.Data.Context;

namespace Jobify.Infrastructure.Repositories;

public class CVRepository : GenericRepository<CV>, ICVRepository
{
    private readonly ApplicationDbContext _context;

    public CVRepository(ApplicationDbContext context) : base(context)
    {
        _context = context;
    }

    public async Task<IEnumerable<CV>> GetCVsByJobSeekerIdAsync(int jobSeekerId)
    {
        return await _context.CVs
            .Where(cv => cv.JobSeekerId == jobSeekerId)
            .ToListAsync();
    }

    public async Task<CV?> GetCVWithDetailsAsync(int cvId)
    {
        return await _context.CVs
            .Include(cv => cv.Skills)
            .Include(cv => cv.Experiences)
            .Include(cv => cv.Certificates)
            .FirstOrDefaultAsync(cv => cv.Id == cvId);
    }

    public async Task<bool> JobSeekerOwnsCVAsync(int jobSeekerId, int cvId)
    {
        return await _context.CVs
            .AnyAsync(cv => cv.Id == cvId && cv.JobSeekerId == jobSeekerId);
    }
}