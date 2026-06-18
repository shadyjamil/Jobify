using Jobify.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Application.Common.Interfaces
{
    public interface IUserRepository : IGenericRepository<User>
    {
        Task<User?> GetUserByEmailAsync(string email);
        Task<bool> IsEmailUniqueAsync(string email);
        Task<User?> GetUserWithDetailsAsync(int userId); // يشمل JobSeeker or Company
    }
}
