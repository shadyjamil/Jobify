using MediatR;

namespace Jobify.Application.Features.Network.Commands;

public record RejectConnectionCommand : IRequest<bool>
{
    public int ConnectionId { get; set; }
    public int JobSeekerId { get; set; } // الطرف اللي هيرفض
}