using MediatR;
using Jobify.Application.Features.Network.DTOs;

namespace Jobify.Application.Features.Network.Queries;

public record GetUserConnectionsQuery : IRequest<List<ConnectionDto>>
{
    public int UserId { get; set; }
    public string UserType { get; set; } = string.Empty; // "JobSeeker" or "Company"
}