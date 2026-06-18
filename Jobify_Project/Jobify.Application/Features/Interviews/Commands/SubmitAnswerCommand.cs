using MediatR;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Commands;

public record SubmitAnswerCommand : IRequest<QuestionResultDto>
{
    public int InterviewId { get; set; }
    public int QuestionId { get; set; }
    public int JobSeekerId { get; set; }
    public string Answer { get; set; } = string.Empty;
}