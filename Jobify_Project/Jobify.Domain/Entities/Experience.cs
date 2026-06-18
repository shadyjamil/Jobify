using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Domain.Entities
{
    public class Experience : BaseEntity
    {
        public string JobTitle { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; } // لو null يمعنى إنها الوظيفة الحالية
    public string? Description { get; set; }

    public int CVId { get; set; }
    public CV CV { get; set; } = null!;
    }
}
