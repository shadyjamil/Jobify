using MediatR;

namespace Jobify.Application.Features.Network.Commands;

public record SendConnectionRequestCommand : IRequest<int>
{
    public int JobSeekerId { get; set; }
    public int ConnectedToId { get; set; }
    public string ConnectedToType { get; set; } = string.Empty;
}