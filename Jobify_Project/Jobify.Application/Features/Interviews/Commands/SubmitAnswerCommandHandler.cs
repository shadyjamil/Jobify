using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Commands;

public class SubmitAnswerCommandHandler : IRequestHandler<SubmitAnswerCommand, QuestionResultDto>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IInterviewService _interviewService;

    public SubmitAnswerCommandHandler(IUnitOfWork unitOfWork, IInterviewService interviewService)
    {
        _unitOfWork = unitOfWork;
        _interviewService = interviewService;
    }

    public async Task<QuestionResultDto> Handle(SubmitAnswerCommand request, CancellationToken cancellationToken)
    {
        // 1- نجيب السؤال
        var question = await _unitOfWork.InterviewQuestions.GetByIdAsync(request.QuestionId);
        if (question == null || question.InterviewId != request.InterviewId)
            throw new Exception("Question not found");

        // 2- نستخدم خدمة التقييم (Infrastructure)
        var evaluatedQuestion = await _interviewService.EvaluateAnswerAsync(request.QuestionId, request.Answer);

        // 3- نحفظ الإجابة والتقييم
        question.UserAnswer = request.Answer;
        question.AIFeedback = evaluatedQuestion?.AIFeedback;
        question.Score = evaluatedQuestion?.Score;
        question.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.InterviewQuestions.Update(question);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // 4- نرجع النتيجة
        return new QuestionResultDto
        {
            QuestionId = question.Id,
            UserAnswer = question.UserAnswer,
            AIFeedback = question.AIFeedback,
            Score = question.Score ?? 0
        };
    }
}