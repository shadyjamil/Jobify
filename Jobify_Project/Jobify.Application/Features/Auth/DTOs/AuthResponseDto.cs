namespace Jobify.Application.Features.Auth.DTOs;

public class AuthResponseDto
{
    public int UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Token { get; set; } = string.Empty;
    public string AccountType { get; set; } = string.Empty;
}