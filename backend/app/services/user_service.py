from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user import UserProfile, UserUpdate

class UserService:
    @staticmethod
    def get_profile(user: User) -> UserProfile:
        display_name = user.name or "Student"
        s_id = user.student_id or "21BCE0999"
        dept = user.department or "Computer Science & Engineering"
        sem = user.semester or "6th Semester"
        return UserProfile(
            id=user.id,
            name=display_name,
            fullName=display_name,
            email=user.email,
            student_id=s_id,
            studentId=s_id,
            department=dept,
            semester=sem,
            created_at=user.created_at
        )

    @staticmethod
    def update_profile(db: Session, user: User, update_data: UserUpdate) -> UserProfile:
        new_name = update_data.name or update_data.fullName
        if new_name is not None:
            user.name = new_name
        if update_data.email is not None:
            user.email = update_data.email
        
        new_student_id = update_data.student_id or update_data.studentId
        if new_student_id is not None:
            user.student_id = new_student_id
            
        if update_data.department is not None:
            user.department = update_data.department
        if update_data.semester is not None:
            user.semester = update_data.semester

        db.commit()
        db.refresh(user)

        display_name = user.name or "Student"
        s_id = user.student_id or "21BCE0999"
        dept = user.department or "Computer Science & Engineering"
        sem = user.semester or "6th Semester"

        return UserProfile(
            id=user.id,
            name=display_name,
            fullName=display_name,
            email=user.email,
            student_id=s_id,
            studentId=s_id,
            department=dept,
            semester=sem,
            created_at=user.created_at
        )
