using MediatR;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Queries;

public record GetUserInterviewsQuery : IRequest<List<InterviewDto>>
{
    public int UserId { get; set; }
}