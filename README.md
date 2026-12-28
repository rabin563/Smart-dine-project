Smart Dine Backend
This is the backend for the Smart Dine project, built with Django.

Requirements
Ensure you have Python installed. The project dependencies are listed in requirements.txt.

Getting Started
Follow these steps to set up and run the backend locally:

1. Set up a Virtual Environment (Recommended)
Navigate to the backend directory and create a virtual environment:

cd c:\7th-R-finalyear\finalYearProject\backend
python -m venv venv
Activate the virtual environment:

Windows (PowerShell): .\venv\Scripts\activate
Windows (Command Prompt): .\venv\Scripts\activate.bat
Mac/Linux: source venv/bin/activate
2. Install Dependencies
Install all the required Python packages:

pip install -r requirements.txt
3. Database Setup (First Run Only)
If you are running the project for the first time, you will need to initialize your database and run migrations:

python manage.py migrate
python init_db.py
python seed_db.py
4. Run the Development Server
Start the Django development server:

python manage.py runserver 808
