using MediatR;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Queries;

public record GetInterviewByIdQuery : IRequest<InterviewDto?>
{
    public int InterviewId { get; set; }
    public int JobSeekerId { get; set; }
}