using Jobify.Domain.Entities;
using Jobify.Domain.Enums;

public class User : BaseEntity
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public AccountType AccountType { get; set; } = AccountType.JobSeeker; // هنا الحل

    public JobSeeker? JobSeeker { get; set; }
    public Company? Company { get; set; }
}