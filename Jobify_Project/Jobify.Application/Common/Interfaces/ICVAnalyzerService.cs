using Jobify.Domain.Entities;
using Jobify.Application.Features.Analyzer.DTOs;

namespace Jobify.Application.Common.Interfaces;

public interface ICVAnalyzerService
{
    Task<CVAnalysisResultDto> AnalyzeCVAsync(CV cv);
}