using MediatR;
using Jobify.Domain.Entities;

namespace Jobify.Application.Features.Auth.Queries;

public record GetUserByIdQuery : IRequest<User?>
{
    public int UserId { get; set; }
}