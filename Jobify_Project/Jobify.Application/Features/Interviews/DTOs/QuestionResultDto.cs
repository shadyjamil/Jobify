namespace Jobify.Application.Features.Interviews.DTOs;

public class QuestionResultDto
{
    public int QuestionId { get; set; }
    public string UserAnswer { get; set; } = string.Empty;
    public string AIFeedback { get; set; } = string.Empty;
    public int Score { get; set; }
}