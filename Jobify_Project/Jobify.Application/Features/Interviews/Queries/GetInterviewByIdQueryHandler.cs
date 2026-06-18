using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Queries;

public class GetInterviewByIdQueryHandler : IRequestHandler<GetInterviewByIdQuery, InterviewDto?>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetInterviewByIdQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<InterviewDto?> Handle(GetInterviewByIdQuery request, CancellationToken cancellationToken)
    {
        // 1- نجيب المقابلة
        var interview = await _unitOfWork.Interviews.GetByIdAsync(request.InterviewId);

        if (interview == null || interview.JobSeekerId != request.JobSeekerId)
            return null;

        // 2- نجيب الأسئلة
        var questions = await _unitOfWork.InterviewQuestions
            .FindAsync(q => q.InterviewId == request.InterviewId);

        // 3- نحول لـ DTO
        return new InterviewDto
        {
            Id = interview.Id,
            Title = interview.Title,
            JobSeekerId = interview.JobSeekerId,
            Status = interview.Status.ToString(),
            ScheduledAt = interview.ScheduledAt,
            Questions = questions.Select(q => new QuestionDto
            {
                Id = q.Id,
                QuestionText = q.QuestionText
            }).ToList()
        };
    }
}