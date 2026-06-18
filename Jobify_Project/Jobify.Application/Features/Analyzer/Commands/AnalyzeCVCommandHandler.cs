using MediatR;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.Analyzer.DTOs;

namespace Jobify.Application.Features.Analyzer.Commands;

public class AnalyzeCVCommandHandler : IRequestHandler<AnalyzeCVCommand, CVAnalysisResultDto>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICVAnalyzerService _cvAnalyzerService;

    public AnalyzeCVCommandHandler(IUnitOfWork unitOfWork, ICVAnalyzerService cvAnalyzerService)
    {
        _unitOfWork = unitOfWork;
        _cvAnalyzerService = cvAnalyzerService;
    }

    public async Task<CVAnalysisResultDto> Handle(AnalyzeCVCommand request, CancellationToken cancellationToken)
    {
        // 1- نجيب الـ CV من قاعدة البيانات
        var cv = await (_unitOfWork.CVs as ICVRepository)?.GetCVWithDetailsAsync(request.CVId);
        if (cv == null || cv.JobSeekerId != request.JobSeekerId)
            throw new Exception("CV not found or access denied");

        // 2- نبعته لخدمة التحليل (هتتعمل في Infrastructure)
        var result = await _cvAnalyzerService.AnalyzeCVAsync(cv);

        // 3- نرجع النتيجة
        return result;
    }
}