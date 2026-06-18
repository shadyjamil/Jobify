using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.Analyzer.DTOs;

namespace Jobify.Infrastructure.Services.AI;

public class CVAnalyzerService : ICVAnalyzerService
{
    // هنحتاج بعدين HttpClient أو خدمة OpenAI
    private readonly HttpClient _httpClient;

    public CVAnalyzerService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<CVAnalysisResultDto> AnalyzeCVAsync(CV cv)
    {
        // هنا هنكتب منطق التحليل الفعلي بعدين (OpenAI API مثلاً)
        // دلوقتي هنرجع نتيجة تجريبية مؤقتاً

        await Task.Delay(100); // محاكاة لوقت الاستجابة

        return new CVAnalysisResultDto
        {
            CVId = cv.Id,
            Score = 85,
            Strengths = new List<string> { "خبرة جيدة في C#", "مهارات تواصل ممتازة" },
            Weaknesses = new List<string> { "الخبرة في Entity Framework قليلة", "لا توجد شهادات مهنية" },
            Suggestions = new List<string> { "أخذ دورة في Entity Framework", "الحصول على شهادة Microsoft" },
            Summary = "مرشح واعد مع بعض النقاط للتحسين",
            AnalyzedAt = DateTime.UtcNow
        };
    }
}