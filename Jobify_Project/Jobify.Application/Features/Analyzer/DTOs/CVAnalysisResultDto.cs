namespace Jobify.Application.Features.Analyzer.DTOs;

public class CVAnalysisResultDto
{
    public int CVId { get; set; }
    public int Score { get; set; }
    public List<string> Strengths { get; set; } = new();
    public List<string> Weaknesses { get; set; } = new();
    public List<string> Suggestions { get; set; } = new();
    public string Summary { get; set; } = string.Empty;
    public DateTime AnalyzedAt { get; set; }
}