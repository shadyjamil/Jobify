using Jobify.Domain.Entities;

namespace Jobify.Application.Common.Interfaces;

public interface IInterviewService
{
    Task<List<InterviewQuestion>> GenerateQuestionsAsync(string jobTitle, int interviewId);
    Task<InterviewQuestion?> EvaluateAnswerAsync(int questionId, string answer);
}