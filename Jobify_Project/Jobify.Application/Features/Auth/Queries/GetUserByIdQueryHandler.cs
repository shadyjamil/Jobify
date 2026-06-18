using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Application.Features.Auth.Queries;

public class GetUserByIdQueryHandler : IRequestHandler<GetUserByIdQuery, User?>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetUserByIdQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<User?> Handle(GetUserByIdQuery request, CancellationToken cancellationToken)
    {
        return await _unitOfWork.Users.GetByIdAsync(request.UserId);
    }
}