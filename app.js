/* =========================================================
   Java Visual Memory Trainer
   app.js
   - Fixed-ID validation
   - Native drag and drop
   - Palette ⇄ Canvas movement
   - Reordering with insertion indicator
   - Study / Exam mode
   - localStorage persistence
   - Confetti success animation
   - Reveal Code modal
   ========================================================= */

(() => {
  "use strict";

  const els = {
    programList: document.getElementById("programList"),
    programName: document.getElementById("programName"),
    problemStatement: document.getElementById("problemStatement"),
    palette: document.getElementById("palette"),
    canvas: document.getElementById("canvas"),
    studyModeBtn: document.getElementById("studyModeBtn"),
    examModeBtn: document.getElementById("examModeBtn"),
    resetBtn: document.getElementById("resetBtn"),
    checkBtn: document.getElementById("checkBtn"),
    revealBtn: document.getElementById("revealBtn"),
    codeModal: document.getElementById("codeModal"),
    modalCode: document.getElementById("modalCode"),
    closeModal: document.getElementById("closeModal"),
    successOverlay: document.getElementById("successOverlay"),
    confettiContainer: document.getElementById("confettiContainer"),
    dropIndicator: document.getElementById("dropIndicator"),
  };

  const STORAGE_KEY = "java-visual-memory-trainer-state-v2";

  const COLOR_CLASS = {
    red: "red",
    blue: "blue",
    green: "green",
    purple: "purple",
    orange: "orange",
  };

  const STATE = {
    mode: "study",
    activeProgram: 0,
    draggedBlockId: null,
    draggedFrom: null,
    indicatorTargetIndex: null,
    indicatorVisible: false,
    programs: [],
    mastery: Array(10).fill(false),
  };

  // ---------------------------------------------------------
  // Program 1-4 compact but valid; 5-10 fully complete
  // Each block has a permanent ID.
  // correctOrder is the exact block ID sequence.
  // ---------------------------------------------------------

  const PROGRAMS = [
    {
      id: 0,
      title: "Basic Programs",
      prompt:
        "Write a Java program that reads two integers, computes their sum, and prints the result.",
      code: `import java.util.Scanner;

public class BasicPrograms {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter two integers: ");
        int a = sc.nextInt();
        int b = sc.nextInt();
        int sum = a + b;
        System.out.println("Sum = " + sum);
        sc.close();
    }
}`,
      blocks: [
        { id: 0, text: "import java.util.Scanner;", color: "orange" },
        { id: 1, text: "public class BasicPrograms {", color: "red" },
        { id: 2, text: "public static void main(String[] args) {", color: "red" },
        { id: 3, text: "Scanner sc = new Scanner(System.in);", color: "orange" },
        { id: 4, text: "int a = sc.nextInt();", color: "blue" },
        { id: 5, text: "int b = sc.nextInt();", color: "blue" },
        { id: 6, text: "int sum = a + b;", color: "orange" },
        { id: 7, text: 'System.out.println("Sum = " + sum);', color: "orange" },
        { id: 8, text: "sc.close();", color: "orange" },
        { id: 9, text: "}", color: "red" },
        { id: 10, text: "}", color: "red" },
      ],
      correctOrder: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      hint:
        "Check the imports, class header, and the main method skeleton first.",
    },
    {
      id: 1,
      title: "Student Class Objects",
      prompt:
        "Create a Student class with USN, Name, Branch, and Phone. Read n objects and print them with headings.",
      code: `import java.util.ArrayList;
import java.util.Scanner;

class Student {
    String USN, Name, Branch, Phone;

    Student(String usn, String name, String branch, String phone) {
        this.USN = usn;
        this.Name = name;
        this.Branch = branch;
        this.Phone = phone;
    }

    void display() {
        System.out.printf("%-12s %-20s %-10s %-12s%n", USN, Name, Branch, Phone);
    }
}

public class StudentClassObjects {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        ArrayList<Student> students = new ArrayList<>();

        System.out.print("Enter number of students: ");
        int n = sc.nextInt();
        sc.nextLine();

        for (int i = 0; i < n; i++) {
            System.out.println("Enter details for student " + (i + 1));
            System.out.print("USN: ");
            String usn = sc.nextLine();
            System.out.print("Name: ");
            String name = sc.nextLine();
            System.out.print("Branch: ");
            String branch = sc.nextLine();
            System.out.print("Phone: ");
            String phone = sc.nextLine();
            students.add(new Student(usn, name, branch, phone));
        }

        System.out.println("\\nUSN          NAME                 BRANCH     PHONE");
        for (Student s : students) s.display();

        sc.close();
    }
}`,
      blocks: [
        { id: 100, text: "import java.util.ArrayList;", color: "orange" },
        { id: 101, text: "import java.util.Scanner;", color: "orange" },
        { id: 102, text: "class Student {", color: "red" },
        { id: 103, text: "String USN, Name, Branch, Phone;", color: "blue" },
        { id: 104, text: "Student(String usn, String name, String branch, String phone) {", color: "purple" },
        { id: 105, text: "this.USN = usn;", color: "orange" },
        { id: 106, text: "this.Name = name;", color: "orange" },
        { id: 107, text: "this.Branch = branch;", color: "orange" },
        { id: 108, text: "this.Phone = phone;", color: "orange" },
        { id: 109, text: "}", color: "purple" },
        { id: 110, text: "void display() {", color: "purple" },
        { id: 111, text: 'System.out.printf("%-12s %-20s %-10s %-12s%n", USN, Name, Branch, Phone);', color: "orange" },
        { id: 112, text: "}", color: "purple" },
        { id: 113, text: "}", color: "red" },
        { id: 114, text: "public class StudentClassObjects {", color: "red" },
        { id: 115, text: "public static void main(String[] args) {", color: "red" },
        { id: 116, text: "Scanner sc = new Scanner(System.in);", color: "orange" },
        { id: 117, text: "ArrayList<Student> students = new ArrayList<>();", color: "blue" },
        { id: 118, text: 'System.out.print("Enter number of students: ");', color: "orange" },
        { id: 119, text: "int n = sc.nextInt();", color: "blue" },
        { id: 120, text: "sc.nextLine();", color: "orange" },
        { id: 121, text: "for (int i = 0; i < n; i++) {", color: "green" },
        { id: 122, text: 'System.out.println("Enter details for student " + (i + 1));', color: "orange" },
        { id: 123, text: 'System.out.print("USN: ");', color: "orange" },
        { id: 124, text: "String usn = sc.nextLine();", color: "blue" },
        { id: 125, text: 'System.out.print("Name: ");', color: "orange" },
        { id: 126, text: "String name = sc.nextLine();", color: "blue" },
        { id: 127, text: 'System.out.print("Branch: ");', color: "orange" },
        { id: 128, text: "String branch = sc.nextLine();", color: "blue" },
        { id: 129, text: 'System.out.print("Phone: ");', color: "orange" },
        { id: 130, text: "String phone = sc.nextLine();", color: "blue" },
        { id: 131, text: "students.add(new Student(usn, name, branch, phone));", color: "orange" },
        { id: 132, text: "}", color: "green" },
        { id: 133, text: 'System.out.println("\\nUSN          NAME                 BRANCH     PHONE");', color: "orange" },
        { id: 134, text: "for (Student s : students) s.display();", color: "green" },
        { id: 135, text: "sc.close();", color: "orange" },
        { id: 136, text: "}", color: "red" },
        { id: 137, text: "}", color: "red" },
      ],
      correctOrder: [
        100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113,
        114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127,
        128, 129, 130, 131, 132, 133, 134, 135, 136, 137,
      ],
      hint: "Look closely at class declaration, constructor, then the loop for input.",
    },
    {
      id: 2,
      title: "Staff Inheritance",
      prompt:
        "Create superclass Staff and subclasses Teaching, Technical, and Contract. Read and display 3 staff objects of each category.",
      code: `import java.util.Scanner;

class Staff {
    String staffId, name, phone;
    double salary;

    Staff(String staffId, String name, String phone, double salary) {
        this.staffId = staffId;
        this.name = name;
        this.phone = phone;
        this.salary = salary;
    }

    void displayBase() {
        System.out.printf("%-10s %-15s %-12s %-10.2f", staffId, name, phone, salary);
    }
}

class Teaching extends Staff {
    String domain;
    int publications;

    Teaching(String staffId, String name, String phone, double salary, String domain, int publications) {
        super(staffId, name, phone, salary);
        this.domain = domain;
        this.publications = publications;
    }

    void display() {
        displayBase();
        System.out.printf(" %-15s %-5d%n", domain, publications);
    }
}

class Technical extends Staff {
    String skills;

    Technical(String staffId, String name, String phone, double salary, String skills) {
        super(staffId, name, phone, salary);
        this.skills = skills;
    }

    void display() {
        displayBase();
        System.out.printf(" %-15s %-5s%n", skills, "-");
    }
}

class Contract extends Staff {
    int period;

    Contract(String staffId, String name, String phone, double salary, int period) {
        super(staffId, name, phone, salary);
        this.period = period;
    }

    void display() {
        displayBase();
        System.out.printf(" %-15s %-5d%n", "-", period);
    }
}

public class StaffInheritance {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        Teaching[] t = new Teaching[3];
        Technical[] tech = new Technical[3];
        Contract[] c = new Contract[3];

        System.out.println("Enter 3 Teaching staff records");
        for (int i = 0; i < 3; i++) {
            System.out.print("StaffId Name Phone Salary Domain Publications: ");
            t[i] = new Teaching(sc.next(), sc.next(), sc.next(), sc.nextDouble(), sc.next(), sc.nextInt());
        }

        System.out.println("Enter 3 Technical staff records");
        for (int i = 0; i < 3; i++) {
            System.out.print("StaffId Name Phone Salary Skills: ");
            tech[i] = new Technical(sc.next(), sc.next(), sc.next(), sc.nextDouble(), sc.next());
        }

        System.out.println("Enter 3 Contract staff records");
        for (int i = 0; i < 3; i++) {
            System.out.print("StaffId Name Phone Salary Period: ");
            c[i] = new Contract(sc.next(), sc.next(), sc.next(), sc.nextDouble(), sc.nextInt());
        }

        System.out.println("\\nTeaching Staff:");
        System.out.println("ID         NAME            PHONE        SALARY     DOMAIN          PUBS");
        for (Teaching x : t) x.display();

        System.out.println("\\nTechnical Staff:");
        System.out.println("ID         NAME            PHONE        SALARY     SKILLS          -");
        for (Technical x : tech) x.display();

        System.out.println("\\nContract Staff:");
        System.out.println("ID         NAME            PHONE        SALARY     -               PERIOD");
        for (Contract x : c) x.display();

        sc.close();
    }
}`,
      blocks: [
        { id: 200, text: "import java.util.Scanner;", color: "orange" },
        { id: 201, text: "class Staff {", color: "red" },
        { id: 202, text: "String staffId, name, phone;", color: "blue" },
        { id: 203, text: "double salary;", color: "blue" },
        { id: 204, text: "Staff(String staffId, String name, String phone, double salary) {", color: "purple" },
        { id: 205, text: "this.staffId = staffId;", color: "orange" },
        { id: 206, text: "this.name = name;", color: "orange" },
        { id: 207, text: "this.phone = phone;", color: "orange" },
        { id: 208, text: "this.salary = salary;", color: "orange" },
        { id: 209, text: "}", color: "purple" },
        { id: 210, text: "void displayBase() {", color: "purple" },
        { id: 211, text: 'System.out.printf("%-10s %-15s %-12s %-10.2f", staffId, name, phone, salary);', color: "orange" },
        { id: 212, text: "}", color: "purple" },
        { id: 213, text: "}", color: "red" },
        { id: 214, text: "class Teaching extends Staff {", color: "red" },
        { id: 215, text: "String domain;", color: "blue" },
        { id: 216, text: "int publications;", color: "blue" },
        { id: 217, text: "Teaching(String staffId, String name, String phone, double salary, String domain, int publications) {", color: "purple" },
        { id: 218, text: "super(staffId, name, phone, salary);", color: "orange" },
        { id: 219, text: "this.domain = domain;", color: "orange" },
        { id: 220, text: "this.publications = publications;", color: "orange" },
        { id: 221, text: "}", color: "purple" },
        { id: 222, text: "void display() {", color: "purple" },
        { id: 223, text: "displayBase();", color: "orange" },
        { id: 224, text: 'System.out.printf(" %-15s %-5d%n", domain, publications);', color: "orange" },
        { id: 225, text: "}", color: "purple" },
        { id: 226, text: "}", color: "red" },
        { id: 227, text: "class Technical extends Staff {", color: "red" },
        { id: 228, text: "String skills;", color: "blue" },
        { id: 229, text: "Technical(String staffId, String name, String phone, double salary, String skills) {", color: "purple" },
        { id: 230, text: "super(staffId, name, phone, salary);", color: "orange" },
        { id: 231, text: "this.skills = skills;", color: "orange" },
        { id: 232, text: "}", color: "purple" },
        { id: 233, text: "void display() {", color: "purple" },
        { id: 234, text: "displayBase();", color: "orange" },
        { id: 235, text: 'System.out.printf(" %-15s %-5s%n", skills, "-");', color: "orange" },
        { id: 236, text: "}", color: "purple" },
        { id: 237, text: "}", color: "red" },
        { id: 238, text: "class Contract extends Staff {", color: "red" },
        { id: 239, text: "int period;", color: "blue" },
        { id: 240, text: "Contract(String staffId, String name, String phone, double salary, int period) {", color: "purple" },
        { id: 241, text: "super(staffId, name, phone, salary);", color: "orange" },
        { id: 242, text: "this.period = period;", color: "orange" },
        { id: 243, text: "}", color: "purple" },
        { id: 244, text: "void display() {", color: "purple" },
        { id: 245, text: "displayBase();", color: "orange" },
        { id: 246, text: 'System.out.printf(" %-15s %-5d%n", "-", period);', color: "orange" },
        { id: 247, text: "}", color: "purple" },
        { id: 248, text: "}", color: "red" },
        { id: 249, text: "public class StaffInheritance {", color: "red" },
        { id: 250, text: "public static void main(String[] args) {", color: "red" },
        { id: 251, text: "Scanner sc = new Scanner(System.in);", color: "orange" },
        { id: 252, text: "Teaching[] t = new Teaching[3];", color: "blue" },
        { id: 253, text: "Technical[] tech = new Technical[3];", color: "blue" },
        { id: 254, text: "Contract[] c = new Contract[3];", color: "blue" },
        { id: 255, text: 'System.out.println("Enter 3 Teaching staff records");', color: "orange" },
        { id: 256, text: "for (int i = 0; i < 3; i++) {", color: "green" },
        { id: 257, text: 'System.out.print("StaffId Name Phone Salary Domain Publications: ");', color: "orange" },
        { id: 258, text: "t[i] = new Teaching(sc.next(), sc.next(), sc.next(), sc.nextDouble(), sc.next(), sc.nextInt());", color: "orange" },
        { id: 259, text: "}", color: "green" },
        { id: 260, text: 'System.out.println("Enter 3 Technical staff records");', color: "orange" },
        { id: 261, text: "for (int i = 0; i < 3; i++) {", color: "green" },
        { id: 262, text: 'System.out.print("StaffId Name Phone Salary Skills: ");', color: "orange" },
        { id: 263, text: "tech[i] = new Technical(sc.next(), sc.next(), sc.next(), sc.nextDouble(), sc.next());", color: "orange" },
        { id: 264, text: "}", color: "green" },
        { id: 265, text: 'System.out.println("Enter 3 Contract staff records");', color: "orange" },
        { id: 266, text: "for (int i = 0; i < 3; i++) {", color: "green" },
        { id: 267, text: 'System.out.print("StaffId Name Phone Salary Period: ");', color: "orange" },
        { id: 268, text: "c[i] = new Contract(sc.next(), sc.next(), sc.next(), sc.nextDouble(), sc.nextInt());", color: "orange" },
        { id: 269, text: "}", color: "green" },
        { id: 270, text: 'System.out.println("\\nTeaching Staff:");', color: "orange" },
        { id: 271, text: 'System.out.println("ID         NAME            PHONE        SALARY     DOMAIN          PUBS");', color: "orange" },
        { id: 272, text: "for (Teaching x : t) x.display();", color: "green" },
        { id: 273, text: 'System.out.println("\\nTechnical Staff:");', color: "orange" },
        { id: 274, text: 'System.out.println("ID         NAME            PHONE        SALARY     SKILLS          -");', color: "orange" },
        { id: 275, text: "for (Technical x : tech) x.display();", color: "green" },
        { id: 276, text: 'System.out.println("\\nContract Staff:");', color: "orange" },
        { id: 277, text: 'System.out.println("ID         NAME            PHONE        SALARY     -               PERIOD");', color: "orange" },
        { id: 278, text: "for (Contract x : c) x.display();", color: "green" },
        { id: 279, text: "sc.close();", color: "orange" },
        { id: 280, text: "}", color: "red" },
        { id: 281, text: "}", color: "red" },
      ],
      correctOrder: [
        200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213,
        214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227,
        228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241,
        242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255,
        256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269,
        270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281,
      ],
      hint:
        "Inheritance blocks should follow superclass → subclasses → input loops → display loops.",
    },
    {
      id: 3,
      title: "Overloading",
      prompt:
        "Demonstrate both method overloading and constructor overloading in one Java program.",
      code: `public class OverloadingDemo {
    OverloadingDemo() {
        System.out.println("Default constructor");
    }

    OverloadingDemo(int a) {
        System.out.println("Single parameter constructor: " + a);
    }

    void show() {
        System.out.println("No parameters");
    }

    void show(int a) {
        System.out.println("One parameter: " + a);
    }

    void show(int a, int b) {
        System.out.println("Two parameters: " + (a + b));
    }

    public static void main(String[] args) {
        OverloadingDemo obj1 = new OverloadingDemo();
        OverloadingDemo obj2 = new OverloadingDemo(10);
        obj1.show();
        obj1.show(5);
        obj1.show(3, 7);
    }
}`,
      blocks: [
        { id: 300, text: "public class OverloadingDemo {", color: "red" },
        { id: 301, text: "OverloadingDemo() {", color: "purple" },
        { id: 302, text: 'System.out.println("Default constructor");', color: "orange" },
        { id: 303, text: "}", color: "purple" },
        { id: 304, text: "OverloadingDemo(int a) {", color: "purple" },
        { id: 305, text: 'System.out.println("Single parameter constructor: " + a);', color: "orange" },
        { id: 306, text: "}", color: "purple" },
        { id: 307, text: "void show() {", color: "purple" },
        { id: 308, text: 'System.out.println("No parameters");', color: "orange" },
        { id: 309, text: "}", color: "purple" },
        { id: 310, text: "void show(int a) {", color: "purple" },
        { id: 311, text: 'System.out.println("One parameter: " + a);', color: "orange" },
        { id: 312, text: "}", color: "purple" },
        { id: 313, text: "void show(int a, int b) {", color: "purple" },
        { id: 314, text: 'System.out.println("Two parameters: " + (a + b));', color: "orange" },
        { id: 315, text: "}", color: "purple" },
        { id: 316, text: "public static void main(String[] args) {", color: "red" },
        { id: 317, text: "OverloadingDemo obj1 = new OverloadingDemo();", color: "orange" },
        { id: 318, text: "OverloadingDemo obj2 = new OverloadingDemo(10);", color: "orange" },
        { id: 319, text: "obj1.show();", color: "orange" },
        { id: 320, text: "obj1.show(5);", color: "orange" },
        { id: 321, text: "obj1.show(3, 7);", color: "orange" },
        { id: 322, text: "}", color: "red" },
        { id: 323, text: "}", color: "red" },
      ],
      correctOrder: [
        300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313,
        314, 315, 316, 317, 318, 319, 320, 321, 322, 323,
      ],
      hint: "Keep constructor overloads together and method overloads together.",
    },

    // -------------------- PROGRAM 5 --------------------
    {
      id: 4,
      title: "Converter Packages",
      prompt:
        "Implement currency, distance, and time converters using Java packages and use them in a main driver class.",
      code: `// currency/CurrencyConverter.java
package currency;

public class CurrencyConverter {
    public static double dollarToInr(double d) {
        return d * 83.0;
    }

    public static double euroToInr(double e) {
        return e * 90.0;
    }

    public static double yenToInr(double y) {
        return y * 0.55;
    }

    public static double inrToDollar(double inr) {
        return inr / 83.0;
    }

    public static double inrToEuro(double inr) {
        return inr / 90.0;
    }

    public static double inrToYen(double inr) {
        return inr / 0.55;
    }
}

// distance/DistanceConverter.java
package distance;

public class DistanceConverter {
    public static double meterToKm(double m) {
        return m / 1000.0;
    }

    public static double milesToKm(double miles) {
        return miles * 1.60934;
    }

    public static double kmToMeter(double km) {
        return km * 1000.0;
    }

    public static double kmToMiles(double km) {
        return km / 1.60934;
    }
}

// timepkg/TimeConverter.java
package timepkg;

public class TimeConverter {
    public static double hoursToMinutes(double h) {
        return h * 60.0;
    }

    public static double hoursToSeconds(double h) {
        return h * 3600.0;
    }

    public static double minutesToHours(double m) {
        return m / 60.0;
    }

    public static double secondsToHours(double s) {
        return s / 3600.0;
    }
}

// ConverterDemo.java
import java.util.Scanner;
import currency.CurrencyConverter;
import distance.DistanceConverter;
import timepkg.TimeConverter;

public class ConverterDemo {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.println("1. Currency");
        System.out.println("2. Distance");
        System.out.println("3. Time");
        System.out.print("Enter choice: ");
        int choice = sc.nextInt();

        switch (choice) {
            case 1:
                System.out.println("10 Dollars = " + CurrencyConverter.dollarToInr(10) + " INR");
                System.out.println("500 INR = " + CurrencyConverter.inrToDollar(500) + " Dollars");
                System.out.println("10 Euro = " + CurrencyConverter.euroToInr(10) + " INR");
                break;
            case 2:
                System.out.println("1500 meters = " + DistanceConverter.meterToKm(1500) + " KM");
                System.out.println("5 miles = " + DistanceConverter.milesToKm(5) + " KM");
                System.out.println("10 KM = " + DistanceConverter.kmToMiles(10) + " Miles");
                break;
            case 3:
                System.out.println("2 hours = " + TimeConverter.hoursToMinutes(2) + " Minutes");
                System.out.println("2 hours = " + TimeConverter.hoursToSeconds(2) + " Seconds");
                System.out.println("120 minutes = " + TimeConverter.minutesToHours(120) + " Hours");
                break;
            default:
                System.out.println("Invalid choice");
        }

        sc.close();
    }
}`,
      blocks: [
        { id: 400, text: "package currency;", color: "red" },
        { id: 401, text: "public class CurrencyConverter {", color: "red" },
        { id: 402, text: "public static double dollarToInr(double d) {", color: "orange" },
        { id: 403, text: "return d * 83.0;", color: "orange" },
        { id: 404, text: "}", color: "red" },
        { id: 405, text: "public static double euroToInr(double e) {", color: "orange" },
        { id: 406, text: "return e * 90.0;", color: "orange" },
        { id: 407, text: "}", color: "red" },
        { id: 408, text: "public static double yenToInr(double y) {", color: "orange" },
        { id: 409, text: "return y * 0.55;", color: "orange" },
        { id: 410, text: "}", color: "red" },
        { id: 411, text: "public static double inrToDollar(double inr) {", color: "orange" },
        { id: 412, text: "return inr / 83.0;", color: "orange" },
        { id: 413, text: "}", color: "red" },
        { id: 414, text: "public static double inrToEuro(double inr) {", color: "orange" },
        { id: 415, text: "return inr / 90.0;", color: "orange" },
        { id: 416, text: "}", color: "red" },
        { id: 417, text: "public static double inrToYen(double inr) {", color: "orange" },
        { id: 418, text: "return inr / 0.55;", color: "orange" },
        { id: 419, text: "}", color: "red" },
        { id: 420, text: "}", color: "red" },
        { id: 421, text: "package distance;", color: "red" },
        { id: 422, text: "public class DistanceConverter {", color: "red" },
        { id: 423, text: "public static double meterToKm(double m) {", color: "orange" },
        { id: 424, text: "return m / 1000.0;", color: "orange" },
        { id: 425, text: "}", color: "red" },
        { id: 426, text: "public static double milesToKm(double miles) {", color: "orange" },
        { id: 427, text: "return miles * 1.60934;", color: "orange" },
        { id: 428, text: "}", color: "red" },
        { id: 429, text: "public static double kmToMeter(double km) {", color: "orange" },
        { id: 430, text: "return km * 1000.0;", color: "orange" },
        { id: 431, text: "}", color: "red" },
        { id: 432, text: "public static double kmToMiles(double km) {", color: "orange" },
        { id: 433, text: "return km / 1.60934;", color: "orange" },
        { id: 434, text: "}", color: "red" },
        { id: 435, text: "}", color: "red" },
        { id: 436, text: "package timepkg;", color: "red" },
        { id: 437, text: "public class TimeConverter {", color: "red" },
        { id: 438, text: "public static double hoursToMinutes(double h) {", color: "orange" },
        { id: 439, text: "return h * 60.0;", color: "orange" },
        { id: 440, text: "}", color: "red" },
        { id: 441, text: "public static double hoursToSeconds(double h) {", color: "orange" },
        { id: 442, text: "return h * 3600.0;", color: "orange" },
        { id: 443, text: "}", color: "red" },
        { id: 444, text: "public static double minutesToHours(double m) {", color: "orange" },
        { id: 445, text: "return m / 60.0;", color: "orange" },
        { id: 446, text: "}", color: "red" },
        { id: 447, text: "public static double secondsToHours(double s) {", color: "orange" },
        { id: 448, text: "return s / 3600.0;", color: "orange" },
        { id: 449, text: "}", color: "red" },
        { id: 450, text: "}", color: "red" },
        { id: 451, text: "import java.util.Scanner;", color: "orange" },
        { id: 452, text: "import currency.CurrencyConverter;", color: "orange" },
        { id: 453, text: "import distance.DistanceConverter;", color: "orange" },
        { id: 454, text: "import timepkg.TimeConverter;", color: "orange" },
        { id: 455, text: "public class ConverterDemo {", color: "red" },
        { id: 456, text: "public static void main(String[] args) {", color: "red" },
        { id: 457, text: "Scanner sc = new Scanner(System.in);", color: "orange" },
        { id: 458, text: 'System.out.println("1. Currency");', color: "orange" },
        { id: 459, text: 'System.out.println("2. Distance");', color: "orange" },
        { id: 460, text: 'System.out.println("3. Time");', color: "orange" },
        { id: 461, text: 'System.out.print("Enter choice: ");', color: "orange" },
        { id: 462, text: "int choice = sc.nextInt();", color: "blue" },
        { id: 463, text: "switch (choice) {", color: "green" },
        { id: 464, text: "case 1:", color: "green" },
        { id: 465, text: 'System.out.println("10 Dollars = " + CurrencyConverter.dollarToInr(10) + " INR");', color: "orange" },
        { id: 466, text: 'System.out.println("500 INR = " + CurrencyConverter.inrToDollar(500) + " Dollars");', color: "orange" },
        { id: 467, text: 'System.out.println("10 Euro = " + CurrencyConverter.euroToInr(10) + " INR");', color: "orange" },
        { id: 468, text: "break;", color: "green" },
        { id: 469, text: "case 2:", color: "green" },
        { id: 470, text: 'System.out.println("1500 meters = " + DistanceConverter.meterToKm(1500) + " KM");', color: "orange" },
        { id: 471, text: 'System.out.println("5 miles = " + DistanceConverter.milesToKm(5) + " KM");', color: "orange" },
        { id: 472, text: 'System.out.println("10 KM = " + DistanceConverter.kmToMiles(10) + " Miles");', color: "orange" },
        { id: 473, text: "break;", color: "green" },
        { id: 474, text: "case 3:", color: "green" },
        { id: 475, text: 'System.out.println("2 hours = " + TimeConverter.hoursToMinutes(2) + " Minutes");', color: "orange" },
        { id: 476, text: 'System.out.println("2 hours = " + TimeConverter.hoursToSeconds(2) + " Seconds");', color: "orange" },
        { id: 477, text: 'System.out.println("120 minutes = " + TimeConverter.minutesToHours(120) + " Hours");', color: "orange" },
        { id: 478, text: "break;", color: "green" },
        { id: 479, text: "default:", color: "green" },
        { id: 480, text: 'System.out.println("Invalid choice");', color: "orange" },
        { id: 481, text: "}", color: "green" },
        { id: 482, text: "sc.close();", color: "orange" },
        { id: 483, text: "}", color: "red" },
        { id: 484, text: "}", color: "red" },
      ],
      correctOrder: [
        400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413,
        414, 415, 416, 417, 418, 419, 420, 421, 422, 423, 424, 425, 426, 427,
        428, 429, 430, 431, 432, 433, 434, 435, 436, 437, 438, 439, 440, 441,
        442, 443, 444, 445, 446, 447, 448, 449, 450, 451, 452, 453, 454, 455,
        456, 457, 458, 459, 460, 461, 462, 463, 464, 465, 466, 467, 468, 469,
        470, 471, 472, 473, 474, 475, 476, 477, 478, 479, 480, 481, 482, 483,
        484,
      ],
      hint:
        "Each package should be complete before the main demo class is assembled.",
    },

    // -------------------- PROGRAM 6 --------------------
    {
      id: 5,
      title: "Resume Interface",
      prompt:
        "Create a Resume interface with biodata() and implement it in Teacher and Student classes.",
      code: `import java.util.Scanner;

interface Resume {
    void biodata();
}

class Teacher implements Resume {
    String name, qualification, subject, experience;

    Teacher(String name, String qualification, String subject, String experience) {
        this.name = name;
        this.qualification = qualification;
        this.subject = subject;
        this.experience = experience;
    }

    public void biodata() {
        System.out.println("Teacher Resume");
        System.out.println("Name: " + name);
        System.out.println("Qualification: " + qualification);
        System.out.println("Subject: " + subject);
        System.out.println("Experience: " + experience);
    }
}

class Student implements Resume {
    String name, usn, branch, cgpa;

    Student(String name, String usn, String branch, String cgpa) {
        this.name = name;
        this.usn = usn;
        this.branch = branch;
        this.cgpa = cgpa;
    }

    public void biodata() {
        System.out.println("Student Resume");
        System.out.println("Name: " + name);
        System.out.println("USN: " + usn);
        System.out.println("Branch: " + branch);
        System.out.println("CGPA: " + cgpa);
    }
}

public class ResumeInterface {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.println("Enter Teacher details:");
        String tName = sc.nextLine();
        String tQual = sc.nextLine();
        String tSub = sc.nextLine();
        String tExp = sc.nextLine();

        System.out.println("Enter Student details:");
        String sName = sc.nextLine();
        String sUsn = sc.nextLine();
        String sBranch = sc.nextLine();
        String sCgpa = sc.nextLine();

        Teacher t = new Teacher(tName, tQual, tSub, tExp);
        Student s = new Student(sName, sUsn, sBranch, sCgpa);

        t.biodata();
        System.out.println();
        s.biodata();

        sc.close();
    }
}`,
      blocks: [
        { id: 500, text: "import java.util.Scanner;", color: "orange" },
        { id: 501, text: "interface Resume {", color: "red" },
        { id: 502, text: "void biodata();", color: "purple" },
        { id: 503, text: "}", color: "red" },
        { id: 504, text: "class Teacher implements Resume {", color: "red" },
        { id: 505, text: "String name, qualification, subject, experience;", color: "blue" },
        { id: 506, text: "Teacher(String name, String qualification, String subject, String experience) {", color: "purple" },
        { id: 507, text: "this.name = name;", color: "orange" },
        { id: 508, text: "this.qualification = qualification;", color: "orange" },
        { id: 509, text: "this.subject = subject;", color: "orange" },
        { id: 510, text: "this.experience = experience;", color: "orange" },
        { id: 511, text: "}", color: "purple" },
        { id: 512, text: "public void biodata() {", color: "purple" },
        { id: 513, text: 'System.out.println("Teacher Resume");', color: "orange" },
        { id: 514, text: 'System.out.println("Name: " + name);', color: "orange" },
        { id: 515, text: 'System.out.println("Qualification: " + qualification);', color: "orange" },
        { id: 516, text: 'System.out.println("Subject: " + subject);', color: "orange" },
        { id: 517, text: 'System.out.println("Experience: " + experience);', color: "orange" },
        { id: 518, text: "}", color: "purple" },
        { id: 519, text: "}", color: "red" },
        { id: 520, text: "class Student implements Resume {", color: "red" },
        { id: 521, text: "String name, usn, branch, cgpa;", color: "blue" },
        { id: 522, text: "Student(String name, String usn, String branch, String cgpa) {", color: "purple" },
        { id: 523, text: "this.name = name;", color: "orange" },
        { id: 524, text: "this.usn = usn;", color: "orange" },
        { id: 525, text: "this.branch = branch;", color: "orange" },
        { id: 526, text: "this.cgpa = cgpa;", color: "orange" },
        { id: 527, text: "}", color: "purple" },
        { id: 528, text: "public void biodata() {", color: "purple" },
        { id: 529, text: 'System.out.println("Student Resume");', color: "orange" },
        { id: 530, text: 'System.out.println("Name: " + name);', color: "orange" },
        { id: 531, text: 'System.out.println("USN: " + usn);', color: "orange" },
        { id: 532, text: 'System.out.println("Branch: " + branch);', color: "orange" },
        { id: 533, text: 'System.out.println("CGPA: " + cgpa);', color: "orange" },
        { id: 534, text: "}", color: "purple" },
        { id: 535, text: "}", color: "red" },
        { id: 536, text: "public class ResumeInterface {", color: "red" },
        { id: 537, text: "public static void main(String[] args) {", color: "red" },
        { id: 538, text: "Scanner sc = new Scanner(System.in);", color: "orange" },
        { id: 539, text: 'System.out.println("Enter Teacher details:");', color: "orange" },
        { id: 540, text: "String tName = sc.nextLine();", color: "blue" },
        { id: 541, text: "String tQual = sc.nextLine();", color: "blue" },
        { id: 542, text: "String tSub = sc.nextLine();", color: "blue" },
        { id: 543, text: "String tExp = sc.nextLine();", color: "blue" },
        { id: 544, text: 'System.out.println("Enter Student details:");', color: "orange" },
        { id: 545, text: "String sName = sc.nextLine();", color: "blue" },
        { id: 546, text: "String sUsn = sc.nextLine();", color: "blue" },
        { id: 547, text: "String sBranch = sc.nextLine();", color: "blue" },
        { id: 548, text: "String sCgpa = sc.nextLine();", color: "blue" },
        { id: 549, text: "Teacher t = new Teacher(tName, tQual, tSub, tExp);", color: "orange" },
        { id: 550, text: "Student s = new Student(sName, sUsn, sBranch, sCgpa);", color: "orange" },
        { id: 551, text: "t.biodata();", color: "orange" },
        { id: 552, text: 'System.out.println();', color: "orange" },
        { id: 553, text: "s.biodata();", color: "orange" },
        { id: 554, text: "sc.close();", color: "orange" },
        { id: 555, text: "}", color: "red" },
        { id: 556, text: "}", color: "red" },
      ],
      correctOrder: [
        500, 501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 512, 513,
        514, 515, 516, 517, 518, 519, 520, 521, 522, 523, 524, 525, 526, 527,
        528, 529, 530, 531, 532, 533, 534, 535, 536, 537, 538, 539, 540, 541,
        542, 543, 544, 545, 546, 547, 548, 549, 550, 551, 552, 553, 554, 555,
        556,
      ],
      hint:
        "The interface comes first, then the two implementing classes, then the driver class.",
    },

    // -------------------- PROGRAM 7 --------------------
    {
      id: 6,
      title: "Multithreading Application",
      prompt:
        "Create three threads: one generates a random integer every 1 second, one prints its square, and one prints its cube.",
      code: `import java.util.Random;

class NumberThread extends Thread {
    private final SharedNumber shared;

    NumberThread(SharedNumber shared) {
        this.shared = shared;
    }

    public void run() {
        Random random = new Random();
        for (int i = 0; i < 10; i++) {
            synchronized (shared) {
                while (shared.hasValue) {
                    try {
                        shared.wait();
                    } catch (InterruptedException e) {
                        return;
                    }
                }
                shared.value = random.nextInt(100);
                System.out.println("Generated Number: " + shared.value);
                shared.hasValue = true;
                shared.notifyAll();
            }

            try {
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                return;
            }
        }
    }
}

class SquareThread extends Thread {
    private final SharedNumber shared;

    SquareThread(SharedNumber shared) {
        this.shared = shared;
    }

    public void run() {
        for (int i = 0; i < 10; i++) {
            synchronized (shared) {
                while (!shared.hasValue) {
                    try {
                        shared.wait();
                    } catch (InterruptedException e) {
                        return;
                    }
                }
                System.out.println("Square: " + (shared.value * shared.value));
                shared.notifyAll();
            }
        }
    }
}

class CubeThread extends Thread {
    private final SharedNumber shared;

    CubeThread(SharedNumber shared) {
        this.shared = shared;
    }

    public void run() {
        for (int i = 0; i < 10; i++) {
            synchronized (shared) {
                while (!shared.hasValue) {
                    try {
                        shared.wait();
                    } catch (InterruptedException e) {
                        return;
                    }
                }
                System.out.println("Cube: " + (shared.value * shared.value * shared.value));
                shared.hasValue = false;
                shared.notifyAll();
            }
        }
    }
}

class SharedNumber {
    int value;
    boolean hasValue = false;
}

public class MultithreadingApplication {
    public static void main(String[] args) {
        SharedNumber shared = new SharedNumber();

        NumberThread t1 = new NumberThread(shared);
        SquareThread t2 = new SquareThread(shared);
        CubeThread t3 = new CubeThread(shared);

        t1.start();
        t2.start();
        t3.start();
    }
}`,
      blocks: [
        { id: 600, text: "import java.util.Random;", color: "orange" },
        { id: 601, text: "class SharedNumber {", color: "red" },
        { id: 602, text: "int value;", color: "blue" },
        { id: 603, text: "boolean hasValue = false;", color: "blue" },
        { id: 604, text: "}", color: "red" },
        { id: 605, text: "class NumberThread extends Thread {", color: "red" },
        { id: 606, text: "private final SharedNumber shared;", color: "blue" },
        { id: 607, text: "NumberThread(SharedNumber shared) {", color: "purple" },
        { id: 608, text: "this.shared = shared;", color: "orange" },
        { id: 609, text: "}", color: "purple" },
        { id: 610, text: "public void run() {", color: "purple" },
        { id: 611, text: "Random random = new Random();", color: "orange" },
        { id: 612, text: "for (int i = 0; i < 10; i++) {", color: "green" },
        { id: 613, text: "synchronized (shared) {", color: "green" },
        { id: 614, text: "while (shared.hasValue) {", color: "green" },
        { id: 615, text: "try {", color: "green" },
        { id: 616, text: "shared.wait();", color: "orange" },
        { id: 617, text: "} catch (InterruptedException e) {", color: "green" },
        { id: 618, text: "return;", color: "green" },
        { id: 619, text: "}", color: "green" },
        { id: 620, text: "}", color: "green" },
        { id: 621, text: "shared.value = random.nextInt(100);", color: "orange" },
        { id: 622, text: 'System.out.println("Generated Number: " + shared.value);', color: "orange" },
        { id: 623, text: "shared.hasValue = true;", color: "blue" },
        { id: 624, text: "shared.notifyAll();", color: "orange" },
        { id: 625, text: "}", color: "green" },
        { id: 626, text: "try {", color: "green" },
        { id: 627, text: "Thread.sleep(1000);", color: "orange" },
        { id: 628, text: "} catch (InterruptedException e) {", color: "green" },
        { id: 629, text: "return;", color: "green" },
        { id: 630, text: "}", color: "green" },
        { id: 631, text: "}", color: "green" },
        { id: 632, text: "}", color: "red" },
        { id: 633, text: "class SquareThread extends Thread {", color: "red" },
        { id: 634, text: "private final SharedNumber shared;", color: "blue" },
        { id: 635, text: "SquareThread(SharedNumber shared) {", color: "purple" },
        { id: 636, text: "this.shared = shared;", color: "orange" },
        { id: 637, text: "}", color: "purple" },
        { id: 638, text: "public void run() {", color: "purple" },
        { id: 639, text: "for (int i = 0; i < 10; i++) {", color: "green" },
        { id: 640, text: "synchronized (shared) {", color: "green" },
        { id: 641, text: "while (!shared.hasValue) {", color: "green" },
        { id: 642, text: "try {", color: "green" },
        { id: 643, text: "shared.wait();", color: "orange" },
        { id: 644, text: "} catch (InterruptedException e) {", color: "green" },
        { id: 645, text: "return;", color: "green" },
        { id: 646, text: "}", color: "green" },
        { id: 647, text: "}", color: "green" },
        { id: 648, text: 'System.out.println("Square: " + (shared.value * shared.value));', color: "orange" },
        { id: 649, text: "shared.notifyAll();", color: "orange" },
        { id: 650, text: "}", color: "green" },
        { id: 651, text: "}", color: "green" },
        { id: 652, text: "}", color: "red" },
        { id: 653, text: "class CubeThread extends Thread {", color: "red" },
        { id: 654, text: "private final SharedNumber shared;", color: "blue" },
        { id: 655, text: "CubeThread(SharedNumber shared) {", color: "purple" },
        { id: 656, text: "this.shared = shared;", color: "orange" },
        { id: 657, text: "}", color: "purple" },
        { id: 658, text: "public void run() {", color: "purple" },
        { id: 659, text: "for (int i = 0; i < 10; i++) {", color: "green" },
        { id: 660, text: "synchronized (shared) {", color: "green" },
        { id: 661, text: "while (!shared.hasValue) {", color: "green" },
        { id: 662, text: "try {", color: "green" },
        { id: 663, text: "shared.wait();", color: "orange" },
        { id: 664, text: "} catch (InterruptedException e) {", color: "green" },
        { id: 665, text: "return;", color: "green" },
        { id: 666, text: "}", color: "green" },
        { id: 667, text: "}", color: "green" },
        { id: 668, text: 'System.out.println("Cube: " + (shared.value * shared.value * shared.value));', color: "orange" },
        { id: 669, text: "shared.hasValue = false;", color: "blue" },
        { id: 670, text: "shared.notifyAll();", color: "orange" },
        { id: 671, text: "}", color: "green" },
        { id: 672, text: "}", color: "green" },
        { id: 673, text: "}", color: "red" },
        { id: 674, text: "public class MultithreadingApplication {", color: "red" },
        { id: 675, text: "public static void main(String[] args) {", color: "red" },
        { id: 676, text: "SharedNumber shared = new SharedNumber();", color: "blue" },
        { id: 677, text: "NumberThread t1 = new NumberThread(shared);", color: "orange" },
        { id: 678, text: "SquareThread t2 = new SquareThread(shared);", color: "orange" },
        { id: 679, text: "CubeThread t3 = new CubeThread(shared);", color: "orange" },
        { id: 680, text: "t1.start();", color: "orange" },
        { id: 681, text: "t2.start();", color: "orange" },
        { id: 682, text: "t3.start();", color: "orange" },
        { id: 683, text: "}", color: "red" },
        { id: 684, text: "}", color: "red" },
      ],
      correctOrder: [
        600, 601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613,
        614, 615, 616, 617, 618, 619, 620, 621, 622, 623, 624, 625, 626, 627,
        628, 629, 630, 631, 632, 633, 634, 635, 636, 637, 638, 639, 640, 641,
        642, 643, 644, 645, 646, 647, 648, 649, 650, 651, 652, 653, 654, 655,
        656, 657, 658, 659, 660, 661, 662, 663, 664, 665, 666, 667, 668, 669,
        670, 671, 672, 673, 674, 675, 676, 677, 678, 679, 680, 681, 682, 683,
        684,
      ],
      hint:
        "The shared state class should be first, then generator, square, cube, and finally the main driver.",
    },

    // -------------------- PROGRAM 8 --------------------
    {
      id: 7,
      title: "ArrayList Operations",
      prompt:
        "Perform append, insert, search, and filtering operations on an ArrayList of strings.",
      code: `import java.util.ArrayList;
import java.util.Scanner;

public class ArrayListOperations {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        ArrayList<String> list = new ArrayList<>();

        list.add("Java");
        list.add("Python");
        list.add("C");
        list.add("JavaScript");

        System.out.println("Initial List:");
        System.out.println(list);

        list.add(1, "C++");

        System.out.println("\\nAfter Insert:");
        System.out.println(list);

        System.out.print("\\nEnter string to search: ");
        String search = sc.nextLine();

        if (list.contains(search))
            System.out.println("Found");
        else
            System.out.println("Not Found");

        System.out.print("\\nEnter starting letter: ");
        char ch = sc.next().charAt(0);

        System.out.println("Matching Strings:");
        for (String s : list) {
            if (s.startsWith(String.valueOf(ch))) {
                System.out.println(s);
            }
        }

        sc.close();
    }
}`,
      blocks: [
        { id: 700, text: "import java.util.ArrayList;", color: "orange" },
        { id: 701, text: "import java.util.Scanner;", color: "orange" },
        { id: 702, text: "public class ArrayListOperations {", color: "red" },
        { id: 703, text: "public static void main(String[] args) {", color: "red" },
        { id: 704, text: "Scanner sc = new Scanner(System.in);", color: "orange" },
        { id: 705, text: "ArrayList<String> list = new ArrayList<>();", color: "blue" },
        { id: 706, text: 'list.add("Java");', color: "orange" },
        { id: 707, text: 'list.add("Python");', color: "orange" },
        { id: 708, text: 'list.add("C");', color: "orange" },
        { id: 709, text: 'list.add("JavaScript");', color: "orange" },
        { id: 710, text: 'System.out.println("Initial List:");', color: "orange" },
        { id: 711, text: "System.out.println(list);", color: "orange" },
        { id: 712, text: 'list.add(1, "C++");', color: "orange" },
        { id: 713, text: 'System.out.println("\\nAfter Insert:");', color: "orange" },
        { id: 714, text: "System.out.println(list);", color: "orange" },
        { id: 715, text: 'System.out.print("\\nEnter string to search: ");', color: "orange" },
        { id: 716, text: "String search = sc.nextLine();", color: "blue" },
        { id: 717, text: "if (list.contains(search))", color: "green" },
        { id: 718, text: 'System.out.println("Found");', color: "orange" },
        { id: 719, text: "else", color: "green" },
        { id: 720, text: 'System.out.println("Not Found");', color: "orange" },
        { id: 721, text: 'System.out.print("\\nEnter starting letter: ");', color: "orange" },
        { id: 722, text: "char ch = sc.next().charAt(0);", color: "blue" },
        { id: 723, text: 'System.out.println("Matching Strings:");', color: "orange" },
        { id: 724, text: "for (String s : list) {", color: "green" },
        { id: 725, text: "if (s.startsWith(String.valueOf(ch))) {", color: "green" },
        { id: 726, text: "System.out.println(s);", color: "orange" },
        { id: 727, text: "}", color: "green" },
        { id: 728, text: "}", color: "green" },
        { id: 729, text: "sc.close();", color: "orange" },
        { id: 730, text: "}", color: "red" },
        { id: 731, text: "}", color: "red" },
      ],
      correctOrder: [
        700, 701, 702, 703, 704, 705, 706, 707, 708, 709, 710, 711, 712, 713,
        714, 715, 716, 717, 718, 719, 720, 721, 722, 723, 724, 725, 726, 727,
        728, 729, 730, 731,
      ],
      hint:
        "ArrayList creation, then insert/search/filter logic should follow in that order.",
    },

    // -------------------- PROGRAM 9 --------------------
    {
      id: 8,
      title: "Exception Handling",
      prompt:
        "Read two integers a and b, compute and print a / b, and handle arithmetic exception for division by zero.",
      code: `import java.util.Scanner;

public class ExceptionHandlingDemo {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter a: ");
        int a = sc.nextInt();

        System.out.print("Enter b: ");
        int b = sc.nextInt();

        try {
            int result = a / b;
            System.out.println("Result = " + result);
        } catch (ArithmeticException e) {
            System.out.println("Arithmetic Exception: Division by Zero");
        }

        sc.close();
    }
}`,
      blocks: [
        { id: 800, text: "import java.util.Scanner;", color: "orange" },
        { id: 801, text: "public class ExceptionHandlingDemo {", color: "red" },
        { id: 802, text: "public static void main(String[] args) {", color: "red" },
        { id: 803, text: "Scanner sc = new Scanner(System.in);", color: "orange" },
        { id: 804, text: 'System.out.print("Enter a: ");', color: "orange" },
        { id: 805, text: "int a = sc.nextInt();", color: "blue" },
        { id: 806, text: 'System.out.print("Enter b: ");', color: "orange" },
        { id: 807, text: "int b = sc.nextInt();", color: "blue" },
        { id: 808, text: "try {", color: "green" },
        { id: 809, text: "int result = a / b;", color: "orange" },
        { id: 810, text: 'System.out.println("Result = " + result);', color: "orange" },
        { id: 811, text: "} catch (ArithmeticException e) {", color: "green" },
        { id: 812, text: 'System.out.println("Arithmetic Exception: Division by Zero");', color: "orange" },
        { id: 813, text: "}", color: "green" },
        { id: 814, text: "sc.close();", color: "orange" },
        { id: 815, text: "}", color: "red" },
        { id: 816, text: "}", color: "red" },
      ],
      correctOrder: [
        800, 801, 802, 803, 804, 805, 806, 807, 808, 809, 810, 811, 812, 813,
        814, 815, 816,
      ],
      hint:
        "Try-block must wrap the division. The catch block should follow immediately after.",
    },

    // -------------------- PROGRAM 10 --------------------
    {
      id: 9,
      title: "File Analyzer",
      prompt:
        "Read a file name and display whether it exists, is readable, writable, its type, and its length in bytes.",
      code: `import java.io.File;
import java.util.Scanner;

public class FileAnalyzer {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter file name: ");
        String filename = sc.nextLine();

        File f = new File(filename);

        System.out.println("File Exists: " + f.exists());
        System.out.println("Readable   : " + f.canRead());
        System.out.println("Writable   : " + f.canWrite());
        System.out.println("File Type  : " + (f.isFile() ? "File" : "Directory"));
        System.out.println("Length     : " + f.length() + " bytes");

        sc.close();
    }
}`,
      blocks: [
        { id: 900, text: "import java.io.File;", color: "orange" },
        { id: 901, text: "import java.util.Scanner;", color: "orange" },
        { id: 902, text: "public class FileAnalyzer {", color: "red" },
        { id: 903, text: "public static void main(String[] args) {", color: "red" },
        { id: 904, text: "Scanner sc = new Scanner(System.in);", color: "orange" },
        { id: 905, text: 'System.out.print("Enter file name: ");', color: "orange" },
        { id: 906, text: "String filename = sc.nextLine();", color: "blue" },
        { id: 907, text: "File f = new File(filename);", color: "blue" },
        { id: 908, text: 'System.out.println("File Exists: " + f.exists());', color: "orange" },
        { id: 909, text: 'System.out.println("Readable   : " + f.canRead());', color: "orange" },
        { id: 910, text: 'System.out.println("Writable   : " + f.canWrite());', color: "orange" },
        { id: 911, text: 'System.out.println("File Type  : " + (f.isFile() ? "File" : "Directory"));', color: "orange" },
        { id: 912, text: 'System.out.println("Length     : " + f.length() + " bytes");', color: "orange" },
        { id: 913, text: "sc.close();", color: "orange" },
        { id: 914, text: "}", color: "red" },
        { id: 915, text: "}", color: "red" },
      ],
      correctOrder: [900, 901, 902, 903, 904, 905, 906, 907, 908, 909, 910, 911, 912, 913, 914, 915],
      hint:
        "Read the filename first, create the File object, then query its properties one by one.",
    },
  ];

  // Keep the state wired to the program array
  STATE.programs = PROGRAMS;

  // ---------------------------------------------------------
  // Persistence
  // ---------------------------------------------------------

  function saveState() {
    const payload = {
      mode: STATE.mode,
      activeProgram: STATE.activeProgram,
      mastery: STATE.mastery,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.mode === "study" || parsed.mode === "exam") {
          STATE.mode = parsed.mode;
        }
        if (Number.isInteger(parsed.activeProgram) && parsed.activeProgram >= 0 && parsed.activeProgram < PROGRAMS.length) {
          STATE.activeProgram = parsed.activeProgram;
        }
        if (Array.isArray(parsed.mastery) && parsed.mastery.length === PROGRAMS.length) {
          STATE.mastery = parsed.mastery.map(Boolean);
        }
      }
    } catch {
      // ignore bad storage
    }
  }

  // ---------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------

  function escapeHtml(str) {
    return str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function randomize(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  function getProgram() {
    return PROGRAMS[STATE.activeProgram];
  }

  function clearChildren(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function createBlockElement(block, origin) {
    const el = document.createElement("div");
    el.className = `block ${COLOR_CLASS[block.color]}`;
    el.draggable = true;
    el.dataset.blockId = String(block.id);
    el.dataset.origin = origin;

    const text = STATE.mode === "exam" ? "?" : block.text;
    el.innerHTML = `<span class="block-text">${escapeHtml(text)}</span>`;

    el.addEventListener("dragstart", onDragStart);
    el.addEventListener("dragend", onDragEnd);
    el.addEventListener("click", () => {
      if (STATE.mode !== "exam") return;
      const guessed = prompt("Type the block text to reveal it:");
      if (guessed && guessed.trim()) {
        el.querySelector(".block-text").textContent = guessed.trim();
      }
    });

    return el;
  }

  function getBlockById(id) {
    const program = getProgram();
    return program.blocks.find((b) => b.id === id) || null;
  }

  function isCanvasBlock(element) {
    return element && element.classList && element.classList.contains("block");
  }

  function findBlockElementById(id) {
    return document.querySelector(`.block[data-block-id="${CSS.escape(String(id))}"]`);
  }

  function currentCanvasBlockIds() {
    return [...els.canvas.querySelectorAll(".block")].map((el) => Number(el.dataset.blockId));
  }

  function renderProgramList() {
    clearChildren(els.programList);

    PROGRAMS.forEach((program, index) => {
      const item = document.createElement("div");
      item.className = `program-item ${index === STATE.activeProgram ? "active" : ""}`;
      item.innerHTML = `
        <div class="program-name">Program ${index + 1}: ${program.title}</div>
        <div class="program-status ${STATE.mastery[index] ? "mastered" : "unsolved"}">
          ${STATE.mastery[index] ? "🟢 Mastered" : "🔴 Unsolved"}
        </div>
      `;
      item.addEventListener("click", () => {
        STATE.activeProgram = index;
        render();
        saveState();
      });
      els.programList.appendChild(item);
    });
  }

  function renderProblemStatement() {
    const program = getProgram();
    els.programName.textContent = `Program ${STATE.activeProgram + 1}: ${program.title}`;
    els.problemStatement.innerHTML = `
      <p><strong>Task:</strong> ${escapeHtml(program.prompt)}</p>
      <hr style="border:0;border-top:1px solid rgba(255,255,255,.08);margin:14px 0;">
      <p><strong>Mode:</strong> ${STATE.mode === "study" ? "Study Mode" : "Exam Mode"}</p>
      <p style="margin-top:8px;color:var(--muted);">
        Drag blocks into the canvas in the correct order. In Exam Mode, the text is hidden.
      </p>
    `;
  }

  function renderPaletteAndCanvas() {
    const program = getProgram();
    clearChildren(els.palette);
    clearChildren(els.canvas);

    const arranged = randomize(program.blocks);

    arranged.forEach((block) => {
      els.palette.appendChild(createBlockElement(block, "palette"));
    });

    if (STATE.mode === "exam") {
      document.body.classList.add("exam-mode");
    } else {
      document.body.classList.remove("exam-mode");
    }

    if (!els.canvas.children.length) {
      const placeholder = document.createElement("div");
      placeholder.className = "canvas-placeholder";
      placeholder.textContent = "Drag blocks here";
      els.canvas.appendChild(placeholder);
    }
  }

  function renderModeButtons() {
    els.studyModeBtn.classList.toggle("active", STATE.mode === "study");
    els.examModeBtn.classList.toggle("active", STATE.mode === "exam");
  }

  function render() {
    renderProgramList();
    renderProblemStatement();
    renderPaletteAndCanvas();
    renderModeButtons();
    saveState();
  }

  // ---------------------------------------------------------
  // Drag and drop logic
  // ---------------------------------------------------------

  function removePlaceholderIfPresent() {
    const placeholder = els.canvas.querySelector(".canvas-placeholder");
    if (placeholder) placeholder.remove();
  }

  function ensurePlaceholderIfEmpty() {
    if (els.canvas.querySelectorAll(".block").length === 0 && !els.canvas.querySelector(".canvas-placeholder")) {
      const placeholder = document.createElement("div");
      placeholder.className = "canvas-placeholder";
      placeholder.textContent = "Drag blocks here";
      els.canvas.appendChild(placeholder);
    }
  }

  function onDragStart(e) {
    const target = e.currentTarget;
    if (!isCanvasBlock(target)) return;

    STATE.draggedBlockId = Number(target.dataset.blockId);
    STATE.draggedFrom = target.parentElement === els.canvas ? "canvas" : "palette";

    target.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(STATE.draggedBlockId));
    e.dataTransfer.setData("application/x-block-id", String(STATE.draggedBlockId));
  }

  function onDragEnd(e) {
    const target = e.currentTarget;
    target.classList.remove("dragging");
    hideIndicator();
    STATE.draggedBlockId = null;
    STATE.draggedFrom = null;
  }

  function hideIndicator() {
    STATE.indicatorVisible = false;
    STATE.indicatorTargetIndex = null;
    els.dropIndicator.style.display = "none";
  }

  function showIndicatorAt(y, left, width) {
    els.dropIndicator.style.display = "block";
    els.dropIndicator.style.top = `${y}px`;
    els.dropIndicator.style.left = `${left}px`;
    els.dropIndicator.style.width = `${width}px`;
    STATE.indicatorVisible = true;
  }

  function getInsertionIndex(container, clientY) {
    const blocks = [...container.querySelectorAll(".block:not(.dragging)")];
    let index = blocks.length;

    for (let i = 0; i < blocks.length; i++) {
      const rect = blocks[i].getBoundingClientRect();
      const midpoint = rect.top + rect.height / 2;
      if (clientY < midpoint) {
        index = i;
        break;
      }
    }
    return index;
  }

  function placeDraggedBlockInCanvas(blockEl, clientY) {
    removePlaceholderIfPresent();

    const blocks = [...els.canvas.querySelectorAll(".block:not(.dragging)")];
    const index = getInsertionIndex(els.canvas, clientY);

    if (blocks.length === 0) {
      els.canvas.appendChild(blockEl);
      return;
    }

    if (index >= blocks.length) {
      els.canvas.appendChild(blockEl);
      return;
    }

    els.canvas.insertBefore(blockEl, blocks[index]);
  }

  function placeDraggedBlockInPalette(blockEl, clientY) {
    const blocks = [...els.palette.querySelectorAll(".block:not(.dragging)")];
    const index = getInsertionIndex(els.palette, clientY);

    if (blocks.length === 0) {
      els.palette.appendChild(blockEl);
      return;
    }

    if (index >= blocks.length) {
      els.palette.appendChild(blockEl);
      return;
    }

    els.palette.insertBefore(blockEl, blocks[index]);
  }

  function onDragOverCanvas(e) {
    e.preventDefault();

    const rect = els.canvas.getBoundingClientRect();
    const y = e.clientY - rect.top + els.canvas.scrollTop;
    showIndicatorAt(y, 18, rect.width - 36);
    els.canvas.classList.add("drag-over");

    const moving = findBlockElementById(STATE.draggedBlockId);
    if (!moving) return;

    if (moving.parentElement !== els.canvas) {
      // If dragging from palette to canvas, temporarily place the block in canvas for accurate insertion.
      if (!els.canvas.contains(moving)) {
        moving.remove();
        placeDraggedBlockInCanvas(moving, e.clientY);
      }
    } else {
      placeDraggedBlockInCanvas(moving, e.clientY);
    }
  }

  function onDragLeaveCanvas(e) {
    if (!els.canvas.contains(e.relatedTarget)) {
      els.canvas.classList.remove("drag-over");
      hideIndicator();
    }
  }

  function onDropCanvas(e) {
    e.preventDefault();
    els.canvas.classList.remove("drag-over");
    hideIndicator();

    const id = Number(e.dataTransfer.getData("application/x-block-id") || e.dataTransfer.getData("text/plain"));
    const block = findBlockElementById(id);
    if (!block) return;

    if (!els.canvas.contains(block)) {
      block.remove();
      placeDraggedBlockInCanvas(block, e.clientY);
    } else {
      placeDraggedBlockInCanvas(block, e.clientY);
    }

    ensurePlaceholderIfEmpty();
  }

  function onDragOverPalette(e) {
    e.preventDefault();

    const rect = els.palette.getBoundingClientRect();
    const y = e.clientY - rect.top + els.palette.scrollTop;
    showIndicatorAt(y, rect.left + 14, rect.width - 28);

    const id = Number(e.dataTransfer.getData("application/x-block-id") || e.dataTransfer.getData("text/plain"));
    const block = findBlockElementById(id);
    if (!block) return;

    if (!els.palette.contains(block)) {
      block.remove();
      placeDraggedBlockInPalette(block, e.clientY);
    } else {
      placeDraggedBlockInPalette(block, e.clientY);
    }
  }

  function onDropPalette(e) {
    e.preventDefault();
    hideIndicator();

    const id = Number(e.dataTransfer.getData("application/x-block-id") || e.dataTransfer.getData("text/plain"));
    const block = findBlockElementById(id);
    if (!block) return;

    if (!els.palette.contains(block)) {
      block.remove();
      placeDraggedBlockInPalette(block, e.clientY);
    } else {
      placeDraggedBlockInPalette(block, e.clientY);
    }

    ensurePlaceholderIfEmpty();
  }

  // ---------------------------------------------------------
  // Validation
  // ---------------------------------------------------------

  function validateCurrentCanvas() {
    const program = getProgram();
    const currentIds = currentCanvasBlockIds();
    const expected = program.correctOrder;

    if (currentIds.length !== expected.length) {
      return {
        ok: false,
        hint: `You still need ${expected.length - currentIds.length} more block(s). ${program.hint}`,
      };
    }

    for (let i = 0; i < expected.length; i++) {
      if (currentIds[i] !== expected[i]) {
        const expectedBlock = getBlockById(expected[i]);
        return {
          ok: false,
          hint: `Check the block near position ${i + 1}. Expected a ${expectedBlock?.color || "specific"} block here. ${program.hint}`,
        };
      }
    }

    return { ok: true, hint: "" };
  }

  function markMastered() {
    STATE.mastery[STATE.activeProgram] = true;
    saveState();
    renderProgramList();
  }

  function showSuccessOverlay() {
    els.successOverlay.classList.add("show");
    window.setTimeout(() => {
      els.successOverlay.classList.remove("show");
    }, 1300);
  }

  function openModalWithCode() {
    els.modalCode.textContent = getProgram().code;
    els.codeModal.classList.add("show");
  }

  function closeModal() {
    els.codeModal.classList.remove("show");
  }

  function createConfettiBurst() {
    clearChildren(els.confettiContainer);

    const colors = ["#ef4444", "#3b82f6", "#22c55e", "#8b5cf6", "#f97316", "#facc15"];

    for (let i = 0; i < 120; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti";
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.top = `-${10 + Math.random() * 20}px`;
      piece.style.background = colors[i % colors.length];
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      piece.style.animationDelay = `${Math.random() * 0.4}s`;
      piece.style.opacity = "1";
      els.confettiContainer.appendChild(piece);

      window.setTimeout(() => {
        piece.remove();
      }, 3200);
    }
  }

  function onCheckCode() {
    const result = validateCurrentCanvas();

    if (!result.ok) {
      alert(result.hint);
      return;
    }

    markMastered();
    showSuccessOverlay();
    createConfettiBurst();
    openModalWithCode();
  }

  function resetCurrentProgram() {
    renderPaletteAndCanvas();
  }

  function revealCurrentCode() {
    openModalWithCode();
  }

  // ---------------------------------------------------------
  // Exam / Study mode
  // ---------------------------------------------------------

  function setMode(mode) {
    STATE.mode = mode;
    render();
  }

  // ---------------------------------------------------------
  // Events
  // ---------------------------------------------------------

  function bindEvents() {
    els.studyModeBtn.addEventListener("click", () => setMode("study"));
    els.examModeBtn.addEventListener("click", () => setMode("exam"));
    els.resetBtn.addEventListener("click", resetCurrentProgram);
    els.checkBtn.addEventListener("click", onCheckCode);
    els.revealBtn.addEventListener("click", revealCurrentCode);
    els.closeModal.addEventListener("click", closeModal);
    els.codeModal.addEventListener("click", (e) => {
      if (e.target === els.codeModal) closeModal();
    });

    els.canvas.addEventListener("dragover", onDragOverCanvas);
    els.canvas.addEventListener("drop", onDropCanvas);
    els.canvas.addEventListener("dragleave", onDragLeaveCanvas);

    els.palette.addEventListener("dragover", onDragOverPalette);
    els.palette.addEventListener("drop", onDropPalette);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        hideIndicator();
      }
    });
  }

  // ---------------------------------------------------------
  // Init
  // ---------------------------------------------------------

  function init() {
    loadState();
    bindEvents();
    render();
    ensurePlaceholderIfEmpty();
  }

  init();
})();