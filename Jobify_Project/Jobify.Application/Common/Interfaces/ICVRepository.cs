using Jobify.Domain.Entities;

namespace Jobify.Application.Common.Interfaces;

public interface ICVRepository : IGenericRepository<CV>
{
    Task<IEnumerable<CV>> GetCVsByJobSeekerIdAsync(int jobSeekerId);
    Task<CV?> GetCVWithDetailsAsync(int cvId); // ضفناها
    Task<bool> JobSeekerOwnsCVAsync(int jobSeekerId, int cvId);
}