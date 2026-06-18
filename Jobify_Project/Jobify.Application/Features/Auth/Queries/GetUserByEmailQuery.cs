using MediatR;
using Jobify.Domain.Entities;

namespace Jobify.Application.Features.Auth.Queries;

public record GetUserByEmailQuery : IRequest<User?>
{
    public string Email { get; set; } = string.Empty;
}