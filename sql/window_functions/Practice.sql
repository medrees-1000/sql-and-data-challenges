DROP TABLE IF EXISTS students;

CREATE TABLE students(
    empl_id SERIAL PRIMARY KEY, 
    name VARCHAR(30),
    email VARCHAR(50),
    major VARCHAR(50)
    gpa INT
);

INSERT INTO students (emp_id, name, email, major, gpa) VALUES
('Mohammad', 'Mohammad.Bahar05@login.cuny.edu', 'Data Science', 3.5),
('Maya Lin', 'maya.lin@university.edu', 'Data Science', 4),
('Jordan Rivera', 'j.rivera@university.edu', 'Computer Science', 3),
('Tariq Hassan', 'tariq.hassan@university.edu', 'Applied Mathematics', 4),
('Hannah Osei', 'hannah.osei@university.edu', 'Information Systems', 3),
('Devon Brooks', 'devon.brooks@university.edu', 'Statistics', 2);


SELECT 
   name, 
   major
FROM
   students
Where gpa > 3 
    