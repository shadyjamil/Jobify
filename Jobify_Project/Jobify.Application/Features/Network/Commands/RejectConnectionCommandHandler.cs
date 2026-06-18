using MediatR;
using Jobify.Domain.Entities;
using Jobify.Domain.Enums;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Application.Features.Network.Commands;

public class RejectConnectionCommandHandler : IRequestHandler<RejectConnectionCommand, bool>
{
    private readonly IUnitOfWork _unitOfWork;

    public RejectConnectionCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(RejectConnectionCommand request, CancellationToken cancellationToken)
    {
        // 1- نجيب طلب الاتصال
        var connection = await _unitOfWork.Connections.GetByIdAsync(request.ConnectionId);

        if (connection == null)
            throw new Exception("Connection request not found");

        // 2- نحدث الحالة
        connection.Status = ConnectionStatus.Rejected;
        connection.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Connections.Update(connection);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}