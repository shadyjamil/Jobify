using MediatR;
using Jobify.Domain.Entities;
using Jobify.Domain.Enums;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Commands;

public class StartInterviewCommandHandler : IRequestHandler<StartInterviewCommand, InterviewDto>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IInterviewService _interviewService;

    public StartInterviewCommandHandler(IUnitOfWork unitOfWork, IInterviewService interviewService)
    {
        _unitOfWork = unitOfWork;
        _interviewService = interviewService;
    }

    public async Task<InterviewDto> Handle(StartInterviewCommand request, CancellationToken cancellationToken)
    {
        var jobSeeker = await _unitOfWork.JobSeekers.GetByIdAsync(request.JobSeekerId);
        if (jobSeeker == null)
            throw new Exception("JobSeeker not found");

        var interview = new Interview
        {
            JobSeekerId = request.JobSeekerId,
            Title = request.Title,
            ScheduledAt = DateTime.UtcNow,
            Status = InterviewStatus.Scheduled,
            CreatedAt = DateTime.UtcNow
        };

        await _unitOfWork.Interviews.AddAsync(interview);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var questions = await _interviewService.GenerateQuestionsAsync(request.JobTitle, interview.Id);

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