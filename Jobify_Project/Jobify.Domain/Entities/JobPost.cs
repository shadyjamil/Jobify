using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Domain.Entities
{
    public class JobPost : BaseEntity
    {
        public int CompanyId { get; set; }
        public Company Company { get; set; } = null!;

        public string Title { get; set; } = string.Empty; // مسمى الوظيفة
        public string Description { get; set; } = string.Empty; // وصف الوظيفة
        public string? Location { get; set; } // مكان العمل
        public string? JobType { get; set; } // نوع الوظيفة (مثلاً: دوام كامل, دوام جزئي, عن بُعد)
        public DateTime Deadline { get; set; } // آخر موعد للتقديم
        public bool IsActive { get; set; } = true; // هل الوظيفة لسه متاحة؟
    }
}
