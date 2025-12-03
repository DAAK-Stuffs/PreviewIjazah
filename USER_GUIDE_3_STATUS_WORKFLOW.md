# User Guide: 3-Status Submission Workflow

## For Students (Mahasiswa)

### Creating a New Submission
1. Go to "Pengajuan Revisi" tab
2. Fill in the form with your details
3. Click "Kirim Pengajuan" button
4. Your submission status is now **🟨 Sedang diproses** (Under Review - Yellow)

### Editing Your Submission
1. Go back to "Pengajuan Revisi" tab
2. Click "Edit" button on your submission
3. Make your changes (detail, attachments)
4. Click "Perbarui Pengajuan" button
5. Status returns to **🟨 Sedang diproses** (Back to review)

### When Admin Adds Feedback
1. Status changes to **🟠 Ada catatan** (Has Feedback - Orange)
2. You will see the admin's comments in the "Detail Revisi Catatan Admin" section
3. You can review the feedback and:
   - **Option A**: Make corrections and re-submit
   - **Option B**: Contact admin with questions

### When Submission is Complete
1. Status changes to **🟢 Selesai** (Complete - Green)
2. You will see a **⚠️ WARNING** message: "Pengajuan sudah selesai diproses"
3. The edit form is now **LOCKED** - you cannot make any changes
4. If you have questions about the completion, contact your admin

### Status Summary Table
| Status | Color | What It Means | Can You Edit? |
|--------|-------|---------------|--------------|
| 🟨 Sedang diproses | Yellow | Being reviewed by admin | ✅ Yes |
| 🟠 Ada catatan | Orange | Admin has added feedback | ✅ Yes (to address feedback) |
| 🟢 Selesai | Green | Process complete | ❌ No |

---

## For Administrators (Admin)

### Reviewing Submissions
1. Go to **Konfirmasi** tab
2. View list of all student submissions with their current status
3. Click on a submission to see full details

### Checking Submission Details
1. In modal, go to **Tab 1: Detail Revisi**
2. Review student's request details and attachments
3. Check ijazah and transcript documents

### Adding Feedback
1. In modal, go to **Tab 2: Detail Revisi & Catatan**
2. Read student's submitted details
3. In **"Catatan Admin"** field, type your feedback/comments
4. Click **"Tandai Selesai & Simpan Catatan"** button

### Two-Step Completion Process
When you click "Tandai Selesai & Simpan Catatan":

**Step 1**: Your catatan/feedback is saved
- Status changes to **🟠 Ada catatan** (Orange)
- Student can see your feedback

**Step 2**: Submission is marked complete
- Status changes to **🟢 Selesai** (Green)
- Student can no longer edit the submission

### Locked Submissions
- Once marked "Selesai", students **cannot edit** their submission anymore
- If student tries to edit, they will see a warning message
- Submit button will be disabled (grayed out)
- This ensures final submissions remain unchanged

### Status Icon Reference
- **🟨 Yellow** = Active/Under Review = Can be edited
- **🟠 Orange** = Admin Feedback Added = Student reviewing feedback
- **🟢 Green** = Complete/Locked = No more changes allowed

### Admin Workflow Diagram
```
View Submissions
    ↓
Select submission to review
    ↓
Tab 1: Check documents (ijazah, transkrip, detail revisi)
    ↓
Tab 2: Type catatan (feedback) in text field
    ↓
Click "Tandai Selesai & Simpan Catatan"
    ↓
┌─────────────────────────────────────────┐
│ Step 1: Save Catatan                     │
│ ├─ Column J (database) = Your feedback   │
│ ├─ Status becomes 🟠 "Ada catatan"      │
│ └─ Student can see your feedback         │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Step 2: Mark as Selesai                  │
│ ├─ Column N (database) = "Selesai"       │
│ ├─ Status becomes 🟢 "Selesai"          │
│ └─ Student form locked from edits        │
└─────────────────────────────────────────┘
    ↓
Submission processing complete
```

---

## Status Transition Examples

### Example 1: Quick Review
```
1. Student submits → Status: 🟨 Sedang diproses
2. Admin reviews and adds comment → Status: 🟠 Ada catatan
3. Admin marks complete → Status: 🟢 Selesai
```

### Example 2: Multiple Edits Before Feedback
```
1. Student submits → Status: 🟨 Sedang diproses
2. Student edits detail → Status: 🟨 Sedang diproses (reset)
3. Student edits attachment → Status: 🟨 Sedang diproses (reset)
4. Admin reviews and adds comment → Status: 🟠 Ada catatan
5. Admin marks complete → Status: 🟢 Selesai
```

### Example 3: Student Responds to Feedback
```
1. Admin adds feedback → Status: 🟠 Ada catatan
2. Student reads feedback and edits → Status: 🟨 Sedang diproses (reset)
3. Admin re-reviews changes
4. Admin adds new comment (if needed) → Status: 🟠 Ada catatan
5. Admin marks complete → Status: 🟢 Selesai
```

---

## Important Notes

⚠️ **Once a submission is marked as "Selesai" (Complete):**
- Student cannot edit the submission anymore
- The form will show a warning message
- The submit button will be disabled
- Student should contact admin if they have questions

ℹ️ **Status always resets to "Sedang diproses" when:**
- Student edits the submission detail
- Student changes any attachment
- Student changes their WhatsApp number
- Any form field is modified

✅ **Admin feedback is always saved in:**
- "Catatan Admin" field (Column J in spreadsheet)
- Visible to student in the submission detail view
- Preserved even if status changes

---

## Troubleshooting

### "I can't edit my submission anymore"
- Your submission status is 🟢 "Selesai" (Complete)
- This means processing is finished
- Contact admin if you need to make changes

### "I don't see the feedback from admin"
- Your status should be 🟠 "Ada catatan" (Has Feedback)
- Go to "Pengajuan Revisi" tab → check "Detail Revisi Catatan Admin" section
- If still not visible, contact admin

### "The button is grayed out"
- Your submission is locked (Status: 🟢 "Selesai")
- No changes can be made
- Contact admin for assistance

