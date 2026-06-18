using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Infrastructure.Services.AI;

public class InterviewService : IInterviewService
{
    private readonly HttpClient _httpClient;

    public InterviewService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<List<InterviewQuestion>> GenerateQuestionsAsync(string jobTitle, int interviewId)
    {
        // مؤقتاً هنرجع أسئلة وهمية (demo)
        await Task.Delay(100);

        return new List<InterviewQuestion>
        {
            new InterviewQuestion
            {
                Id = 1,
                InterviewId = interviewId,
                QuestionText = $"حدثني عن خبرتك في {jobTitle}؟",
                CreatedAt = DateTime.UtcNow
            },
            new InterviewQuestion
            {
                Id = 2,
                InterviewId = interviewId,
                QuestionText = "ما هي أهم التحديات التي واجهتها وكيف تغلبت عليها؟",
                CreatedAt = DateTime.UtcNow
            },
            new InterviewQuestion
            {
                Id = 3,
                InterviewId = interviewId,
                QuestionText = "أين ترى نفسك بعد 5 سنوات؟",
                CreatedAt = DateTime.UtcNow
            }
        };
    }

    public async Task<InterviewQuestion?> EvaluateAnswerAsync(int questionId, string answer)
    {
        // مؤقتاً هنرجع تقييم وهمي
        await Task.Delay(100);

        return new InterviewQuestion
        {
            Id = questionId,
            UserAnswer = answer,
            AIFeedback = "إجابة جيدة، لكن يمكنك إضافة المزيد من التفاصيل عن المشاريع السابقة.",
            Score = 75
        };
    }
}