using MediatR;

namespace Jobify.Application.Features.CVs.Commands;

public record DeleteCVCommand : IRequest<bool>
{
    public int CVId { get; set; }
    public int JobSeekerId { get; set; }
}