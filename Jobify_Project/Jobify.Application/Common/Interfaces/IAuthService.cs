using Jobify.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Application.Common.Interfaces
{
    public interface IAuthService
    {
        Task<string> GenerateJwtTokenAsync(User user);
        Task<bool> ValidatePasswordAsync(User user, string password);
        string HashPassword(string password);
        Task<User?> ValidateUserCredentialsAsync(string email, string password);
    }
}
