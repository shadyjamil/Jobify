using Microsoft.EntityFrameworkCore;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Infrastructure.Data.Context;

namespace Jobify.Infrastructure.Repositories;

public class InterviewRepository : GenericRepository<Interview>, IInterviewRepository
{
    private readonly ApplicationDbContext _context;

    public InterviewRepository(ApplicationDbContext context) : base(context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Interview>> GetInterviewsByJobSeekerIdAsync(int jobSeekerId)
    {
        return await _context.Interviews
            .Where(i => i.JobSeekerId == jobSeekerId)
            .ToListAsync();
    }

    public async Task<Interview?> GetInterviewWithQuestionsAsync(int interviewId)
    {
        return await _context.Interviews
            .Include(i => i.Questions)
            .FirstOrDefaultAsync(i => i.Id == interviewId);
    }

    public async Task<bool> JobSeekerOwnsInterviewAsync(int jobSeekerId, int interviewId)
    {
        return await _context.Interviews
            .AnyAsync(i => i.Id == interviewId && i.JobSeekerId == jobSeekerId);
    }
}