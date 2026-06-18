using MediatR;
using Jobify.Domain.Enums;

namespace Jobify.Application.Features.Auth.Commands;

public record RegisterCommand : IRequest<int>
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public AccountType UserAccountType { get; set; } // غيرنا الاسم هنا

    // JobSeeker fields
    public string? Phone { get; set; }
    public string? Title { get; set; }

    // Company fields
    public string? CompanyName { get; set; }
    public string? Website { get; set; }
}