using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Infrastructure.Data.Context;
using Jobify.Infrastructure.Repositories;

namespace Jobify.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _context;

    public UnitOfWork(ApplicationDbContext context)
    {
        _context = context;

        Users = new GenericRepository<User>(_context);
        JobSeekers = new GenericRepository<JobSeeker>(_context);
        Companies = new GenericRepository<Company>(_context);
        CVs = new GenericRepository<CV>(_context);
        Skills = new GenericRepository<Skill>(_context);
        Experiences = new GenericRepository<Experience>(_context);
        Certificates = new GenericRepository<Certificate>(_context);
        Interviews = new GenericRepository<Interview>(_context);
        InterviewQuestions = new GenericRepository<InterviewQuestion>(_context);
        Connections = new GenericRepository<Connection>(_context);
        JobPosts = new GenericRepository<JobPost>(_context);
    }

    public IGenericRepository<User> Users { get; private set; }
    public IGenericRepository<JobSeeker> JobSeekers { get; private set; }
    public IGenericRepository<Company> Companies { get; private set; }
    public IGenericRepository<CV> CVs { get; private set; }
    public IGenericRepository<Skill> Skills { get; private set; }
    public IGenericRepository<Experience> Experiences { get; private set; }
    public IGenericRepository<Certificate> Certificates { get; private set; }
    public IGenericRepository<Interview> Interviews { get; private set; }
    public IGenericRepository<InterviewQuestion> InterviewQuestions { get; private set; }
    public IGenericRepository<Connection> Connections { get; private set; }
    public IGenericRepository<JobPost> JobPosts { get; private set; }

    public async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task BeginTransactionAsync()
    {
        await _context.Database.BeginTransactionAsync();
    }

    public async Task CommitTransactionAsync()
    {
        await _context.Database.CommitTransactionAsync();
    }

    public async Task RollbackTransactionAsync()
    {
        await _context.Database.RollbackTransactionAsync();
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}