using MediatR;

namespace Jobify.Application.Features.Auth.Commands;

public record LoginCommand : IRequest<LoginResponse>
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public record LoginResponse
{
    public int UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Token { get; set; } = string.Empty;
    public string AccountTypeName { get; set; } = string.Empty; // غيرنا الاسم هنا
}