using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Jobify.Domain.Entities;

namespace Jobify.Application.Common.Interfaces
{
    public interface IUnitOfWork : IDisposable
    {
        IGenericRepository<User> Users { get; }
        IGenericRepository<JobSeeker> JobSeekers { get; }
        IGenericRepository<Company> Companies { get; }
        IGenericRepository<CV> CVs { get; }
        IGenericRepository<Skill> Skills { get; }
        IGenericRepository<Experience> Experiences { get; }
        IGenericRepository<Certificate> Certificates { get; }
        IGenericRepository<Interview> Interviews { get; }
        IGenericRepository<InterviewQuestion> InterviewQuestions { get; }
        IGenericRepository<Connection> Connections { get; }
        IGenericRepository<JobPost> JobPosts { get; }

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
        Task BeginTransactionAsync();
        Task CommitTransactionAsync();
        Task RollbackTransactionAsync();
    }
}
