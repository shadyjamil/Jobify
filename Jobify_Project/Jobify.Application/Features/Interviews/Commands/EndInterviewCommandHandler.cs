using MediatR;
using Jobify.Domain.Entities;
using Jobify.Domain.Enums;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Commands;

public class EndInterviewCommandHandler : IRequestHandler<EndInterviewCommand, InterviewSummaryDto>
{
    private readonly IUnitOfWork _unitOfWork;

    public EndInterviewCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<InterviewSummaryDto> Handle(EndInterviewCommand request, CancellationToken cancellationToken)
    {
        // 1- نجيب المقابلة
        var interview = await _unitOfWork.Interviews.GetByIdAsync(request.InterviewId);
        if (interview == null || interview.JobSeekerId != request.JobSeekerId)
            throw new Exception("Interview not found or access denied");

        // 2- نجيب كل الأسئلة بتاعتها
        var questions = await _unitOfWork.InterviewQuestions.FindAsync(q => q.InterviewId == request.InterviewId);
        var questionsList = questions.ToList();

        // 3- نحسب المجموع
        int totalScore = questionsList.Sum(q => q.Score ?? 0);
        int averageScore = questionsList.Count > 0 ? totalScore / questionsList.Count : 0;

        // 4- نحدث حالة المقابلة
        interview.Status = InterviewStatus.Completed;
        interview.Score = averageScore;
        interview.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Interviews.Update(interview);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // 5- نرجع الملخص
        return new InterviewSummaryDto
        {
            InterviewId = interview.Id,
            Title = interview.Title,
            TotalQuestions = questionsList.Count,
            AverageScore = averageScore,
            CompletedAt = interview.UpdatedAt ?? DateTime.UtcNow
        };
    }
}