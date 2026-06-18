namespace Jobify.Application.Features.Interviews.DTOs;

public class InterviewSummaryDto
{
    public int InterviewId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int TotalQuestions { get; set; }
    public int AverageScore { get; set; }
    public DateTime CompletedAt { get; set; }
}