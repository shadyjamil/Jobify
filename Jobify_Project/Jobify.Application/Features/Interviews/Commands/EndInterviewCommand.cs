using MediatR;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Commands;

public record EndInterviewCommand : IRequest<InterviewSummaryDto>
{
    public int InterviewId { get; set; }
    public int JobSeekerId { get; set; }
}