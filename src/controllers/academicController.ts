import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Calculate GPA based on Adhi College grade system
const calculateGPA = (marks: any[]) => {
  let totalCredits = 0;
  let earnedPoints = 0;

  marks.forEach((mark) => {
    let gradePoint = 0;
    switch (mark.grade) {
      case 'O': gradePoint = 10; break;
      case 'A+': gradePoint = 9; break;
      case 'A': gradePoint = 8; break;
      case 'B+': gradePoint = 7; break;
      case 'B': gradePoint = 6; break;
      case 'C': gradePoint = 5; break;
      case 'U': gradePoint = 0; break; // Fail
    }
    totalCredits += mark.credits;
    if (gradePoint > 0) {
      earnedPoints += (gradePoint * mark.credits);
    }
  });

  return totalCredits > 0 ? (earnedPoints / totalCredits).toFixed(2) : '0.00';
};

export const getSemesterResults = async (req: Request, res: Response) => {
  try {
    const studentProfile = await prisma.studentProfile.findUnique({
      where: { userId: req.user!.id }
    });

    if (!studentProfile) return res.status(404).json({ error: 'Student not found' });

    const results = await prisma.semesterResult.findMany({
      where: { studentId: studentProfile.id },
      include: { marks: true },
      orderBy: { semester: 'asc' }
    });

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const getTimetable = async (req: Request, res: Response) => {
  try {
    const studentProfile = await prisma.studentProfile.findUnique({
      where: { userId: req.user!.id }
    });

    if (!studentProfile) return res.status(404).json({ error: 'Student not found' });

    const timetable = await prisma.timetableEntry.findMany({
      where: {
        department: studentProfile.department,
        year: studentProfile.year,
        section: studentProfile.section
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { period: 'asc' }
      ]
    });

    res.json(timetable);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const publishMarks = async (req: Request, res: Response) => {
  try {
    const { studentId, semester, marks } = req.body;
    
    // Marks array: [{ subjectCode, subjectName, credits, internalMark, externalMark }]
    let totalCredits = 0;
    let earnedCredits = 0;
    let hasFailed = false;

    const processedMarks = marks.map((m: any) => {
      const totalMark = m.internalMark + m.externalMark;
      let grade = 'U';
      let result = 'FAIL';

      if (totalMark >= 90) grade = 'O';
      else if (totalMark >= 80) grade = 'A+';
      else if (totalMark >= 70) grade = 'A';
      else if (totalMark >= 60) grade = 'B+';
      else if (totalMark >= 50) grade = 'B';
      else if (totalMark >= 45) grade = 'C';

      if (grade !== 'U') {
        result = 'PASS';
        earnedCredits += m.credits;
      } else {
        hasFailed = true;
      }
      
      totalCredits += m.credits;

      return {
        ...m,
        totalMark,
        grade,
        result
      };
    });

    const gpa = calculateGPA(processedMarks);
    
    // Simplistic CGPA logic (just averaging GPAs for now)
    const previousSemesters = await prisma.semesterResult.findMany({
      where: { studentId, semester: { lt: semester } }
    });
    
    let cgpa = parseFloat(gpa as string);
    if (previousSemesters.length > 0) {
      const totalGpa = previousSemesters.reduce((acc, sem) => acc + sem.gpa, 0) + cgpa;
      cgpa = parseFloat((totalGpa / (previousSemesters.length + 1)).toFixed(2));
    }

    const semesterResult = await prisma.semesterResult.create({
      data: {
        studentId,
        semester,
        gpa: parseFloat(gpa as string),
        cgpa,
        totalCredits,
        earnedCredits,
        status: hasFailed ? 'FAIL' : 'PASS',
        marks: {
          create: processedMarks
        }
      },
      include: { marks: true }
    });

    res.json(semesterResult);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to publish marks' });
  }
};

export const getTeacherStudents = async (req: Request, res: Response) => {
  try {
    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { userId: req.user!.id }
    });

    if (!teacherProfile) return res.status(404).json({ error: 'Teacher not found' });

    const students = await prisma.studentProfile.findMany({
      where: { department: teacherProfile.department },
      include: { user: true }
    });

    res.json(students);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching students' });
  }
};

export const submitBatchAttendance = async (req: Request, res: Response) => {
  try {
    const { date, records } = req.body; // records: { studentId: string, status: 'PRESENT' | 'ABSENT' }[]
    
    const attendanceData = records.map((record: any) => ({
      studentId: record.studentId,
      status: record.status,
      date: new Date(date)
    }));

    await prisma.attendance.createMany({
      data: attendanceData
    });

    res.json({ success: true, message: `Marked attendance for ${records.length} students` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit batch attendance' });
  }
};

export const getStudentStats = async (req: Request, res: Response) => {
  try {
    const student = await prisma.studentProfile.findUnique({
      where: { userId: req.user!.id },
      include: {
        user: true,
        semesterResults: { orderBy: { semester: 'desc' }, take: 1 },
        attendances: true
      }
    });

    if (!student) return res.status(404).json({ error: 'Student not found' });

    const totalDays = student.attendances.length;
    const presentDays = student.attendances.filter(a => a.status === 'PRESENT').length;
    const attendancePercentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(0) : 0;
    
    res.json({
      name: `${student.user.firstName} ${student.user.lastName}`,
      department: student.department,
      year: student.year,
      rollNumber: student.rollNumber,
      cgpa: student.semesterResults.length > 0 ? student.semesterResults[0].cgpa : 0,
      attendancePercentage
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch student stats' });
  }
};
