using Jobify.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Application.Common.Interfaces
{
    public interface IInterviewRepository : IGenericRepository<Interview>
    {
        Task<IEnumerable<Interview>> GetInterviewsByJobSeekerIdAsync(int jobSeekerId);
        Task<Interview?> GetInterviewWithQuestionsAsync(int interviewId);
        Task<bool> JobSeekerOwnsInterviewAsync(int jobSeekerId, int interviewId);
    }
}
