namespace Jobify.Application.Features.Interviews.DTOs;

public class InterviewDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int JobSeekerId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime ScheduledAt { get; set; }
    public List<QuestionDto> Questions { get; set; } = new();
}