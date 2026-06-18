using System.ComponentModel.DataAnnotations;
using Jobify.Domain.Enums;

namespace Jobify.Application.Features.Auth.DTOs;

public class RegisterRequestDto
{
    [Required, MinLength(2)]
    public string FullName { get; set; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(6)]
    public string Password { get; set; } = string.Empty;

    [Required]
    public AccountType UserAccountType { get; set; }

    // JobSeeker
    public string? Phone { get; set; }
    public string? Title { get; set; }

    // Company
    public string? CompanyName { get; set; }
    public string? Website { get; set; }
}