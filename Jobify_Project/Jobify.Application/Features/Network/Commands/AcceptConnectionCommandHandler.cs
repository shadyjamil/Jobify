using MediatR;
using Jobify.Domain.Entities;
using Jobify.Domain.Enums;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Application.Features.Network.Commands;

public class AcceptConnectionCommandHandler : IRequestHandler<AcceptConnectionCommand, bool>
{
    private readonly IUnitOfWork _unitOfWork;

    public AcceptConnectionCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(AcceptConnectionCommand request, CancellationToken cancellationToken)
    {
        // 1- نجيب طلب الاتصال
        var connection = await _unitOfWork.Connections.GetByIdAsync(request.ConnectionId);

        if (connection == null)
            throw new Exception("Connection request not found");

        // 2- نتأكد إن اللي بيقبل هو الطرف التاني
        // هنا لازم نحدد الطريقة اللي هنعرف بيه الطرف التاني (Company or JobSeeker)
        // مؤقتاً هنفترض إن JobSeekerId هو الطرف التاني

        // 3- نحدث الحالة
        connection.Status = ConnectionStatus.Accepted;
        connection.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Connections.Update(connection);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}