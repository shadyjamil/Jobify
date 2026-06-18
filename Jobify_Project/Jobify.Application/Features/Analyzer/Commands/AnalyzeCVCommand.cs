using MediatR;
using Jobify.Application.Features.Analyzer.DTOs;

namespace Jobify.Application.Features.Analyzer.Commands;

public record AnalyzeCVCommand : IRequest<CVAnalysisResultDto>
{
    public int CVId { get; set; }
    public int JobSeekerId { get; set; }
}