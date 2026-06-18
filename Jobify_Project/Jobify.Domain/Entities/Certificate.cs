using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Domain.Entities
{
    public class Certificate : BaseEntity
    {
        public string Name { get; set; } = string.Empty; // اسم الشهادة (مثلاً: "Microsoft Certified: Azure Developer Associate")
        public string Issuer { get; set; } = string.Empty; // الجهة المصدرة (مثلاً: "Microsoft", "Google", "Coursera")
        public DateTime IssueDate { get; set; } // تاريخ الإصدار
        public string? CredentialUrl { get; set; } // رابط التحقق من الشهادة (اختياري)

        public int CVId { get; set; }
        public CV CV { get; set; } = null!;
    }
}
