export type OopLanguage = 'Java' | 'C++' | 'Python'
type Trio = [string,string,string]
export type OopSpec = {id:string;lab:number;title:string;concept:string;steps:string[];source:(lang:OopLanguage,n:number)=>string;output:(n:number,input:string)=>string;input?:boolean}
const java=(body:string,extra='',imports='')=>[imports,extra,'public class Main {','  public static void main(String[] args) {',...body.split('\n').map(x=>'    '+x),'  }','}'].filter(Boolean).join('\n')
const cpp=(body:string,extra='',includes='')=>['#include <iostream>', '#include <string>', includes,'using namespace std;',extra,'int main() {',...body.split('\n').map(x=>'  '+x),'  return 0;','}'].filter(Boolean).join('\n')
const make=(id:string,lab:number,title:string,concept:string,steps:string[],code:(n:number)=>Trio,output:OopSpec['output'],input=false):OopSpec=>({id,lab,title,concept,steps:['Start',...steps,'End'],source:(lang,n)=>code(n)[['Java','C++','Python'].indexOf(lang)],output,input})
const line=(n:unknown)=>String(n)
export const oopSpecs:OopSpec[]=[
make('1',1,'Hello World & Input Output','Read a name from standard input and display a greeting.',['Read name','Display greeting'],n=>[
java('Scanner sc = new Scanner(System.in);\nString name = sc.nextLine();\nSystem.out.println("'+(n===3?'Hello':'Welcome')+' " + name);','','import java.util.Scanner;'),
cpp('string name;\ngetline(cin, name);\ncout << "'+(n===3?'Hello':'Welcome')+' " << name << endl;'),
'name = input()\nprint("'+(n===3?'Hello':'Welcome')+'", name)'],
(n,input)=>(n===3?'Hello':'Welcome')+' '+input.split('\n')[0],true),
make('2',1,'Variables, Data Types & Type Casting','Convert a decimal value into an integer; the fractional part is discarded.',['Assign decimal value','Cast to integer','Display integer'],n=>[
java('double value = '+n+'.75;\nint whole = (int) value;\nSystem.out.println(whole);'),
cpp('double value = '+n+'.75;\nint whole = static_cast<int>(value);\ncout << whole << endl;'),
'value = '+n+'.75\nwhole = int(value)\nprint(whole)'],n=>line(n)),
make('3A',2,'Arithmetic Operations','Calculate sum, difference, product and integer quotient.',['Set two numbers','Calculate arithmetic results','Display results'],n=>[
java('int a = '+n+', b = 2;\nSystem.out.println(a+b);\nSystem.out.println(a-b);\nSystem.out.println(a*b);\nSystem.out.println(a/b);'),
cpp('int a = '+n+', b = 2;\ncout << a+b << endl;\ncout << a-b << endl;\ncout << a*b << endl;\ncout << a/b << endl;'),
'a, b = '+n+', 2\nprint(a+b)\nprint(a-b)\nprint(a*b)\nprint(a//b)'],n=>[n+2,n-2,n*2,Math.trunc(n/2)].join('\n')),
make('3B',2,'Relational Operations','Compare operands using greater-than and equality.',['Set two numbers','Compare values','Display comparison results'],n=>[
java('int a = '+n+', b = 3;\nSystem.out.println(a > b ? "yes" : "no");\nSystem.out.println(a == b ? "yes" : "no");'),
cpp('int a = '+n+', b = 3;\ncout << (a > b ? "yes" : "no") << endl;\ncout << (a == b ? "yes" : "no") << endl;'),
'a, b = '+n+', 3\nprint("yes" if a > b else "no")\nprint("yes" if a == b else "no")'],n=>[n>3?'yes':'no',n===3?'yes':'no'].join('\n')),
make('3C',2,'Logical Operations','Combine conditions using AND, OR and NOT.',['Set number','Evaluate AND, OR and NOT','Display boolean results'],n=>[
java('int x = '+n+';\nSystem.out.println(x > 2 && x < 5 ? "yes" : "no");\nSystem.out.println(x < 4 || x > 9 ? "yes" : "no");\nSystem.out.println(!(x == 3) ? "yes" : "no");'),
cpp('int x = '+n+';\ncout << (x > 2 && x < 5 ? "yes" : "no") << endl;\ncout << (x < 4 || x > 9 ? "yes" : "no") << endl;\ncout << (!(x == 3) ? "yes" : "no") << endl;'),
'x = '+n+'\nprint("yes" if x > 2 and x < 5 else "no")\nprint("yes" if x < 4 or x > 9 else "no")\nprint("yes" if not x == 3 else "no")'],n=>[n>2&&n<5,n<4||n>9,n!==3].map(x=>x?'yes':'no').join('\n')),
make('4A',3,'If-Else','Choose one branch according to a condition.',['Set number','Check number > 4','Display High or Low'],n=>[
java('int x = '+n+';\nif (x > 4) {\n  System.out.println("High");\n} else {\n  System.out.println("Low");\n}'),
cpp('int x = '+n+';\nif (x > 4) {\n  cout << "High" << endl;\n} else {\n  cout << "Low" << endl;\n}'),
'x = '+n+'\nif x > 4:\n    print("High")\nelse:\n    print("Low")'],n=>n>4?'High':'Low'),
make('4B',3,'Switch Case','Use switch in Java/C++ and match in Python 3.10+.',['Set choice','Match case or default','Display selected case'],n=>[
java('int choice = '+n+';\nswitch (choice) {\n  case 3: System.out.println("Three"); break;\n  case 5: System.out.println("Five"); break;\n  default: System.out.println("Other");\n}'),
cpp('int choice = '+n+';\nswitch (choice) {\n  case 3: cout << "Three" << endl; break;\n  case 5: cout << "Five" << endl; break;\n  default: cout << "Other" << endl;\n}'),
'choice = '+n+'\nmatch choice:\n    case 3:\n        print("Three")\n    case 5:\n        print("Five")\n    case _:\n        print("Other")'],n=>n===3?'Three':n===5?'Five':'Other'),
...(['For Loop','While Loop','Do While Loop'] as const).map((title,k)=>make('5'+['A','B','C'][k],4,title,k===2?'Python emulates do-while using while True and break; the body executes before the condition.':'Repeat the body until the limit is reached.',['Initialize counter','Repeat until counter reaches limit','Display each counter'],n=>[
java(k===0?'for (int i = 1; i <= '+n+'; i++) {\n  System.out.println(i);\n}':k===1?'int i = 1;\nwhile (i <= '+n+') {\n  System.out.println(i++);\n}':'int i = 1;\ndo {\n  System.out.println(i++);\n} while (i <= '+n+');'),
cpp(k===0?'for (int i = 1; i <= '+n+'; i++) {\n  cout << i << endl;\n}':k===1?'int i = 1;\nwhile (i <= '+n+') {\n  cout << i++ << endl;\n}':'int i = 1;\ndo {\n  cout << i++ << endl;\n} while (i <= '+n+');'),
k===0?'for i in range(1, '+(n+1)+'):\n    print(i)':k===1?'i = 1\nwhile i <= '+n+':\n    print(i)\n    i += 1':'i = 1\nwhile True:\n    print(i)\n    i += 1\n    if i > '+n+':\n        break'],
n=>Array.from({length:n},(_,i)=>i+1).join('\n'))),
make('6',4,'Break & Continue','Continue skips one iteration; break exits the loop.',['Start loop','Skip 2; stop after limit','Display remaining numbers'],n=>[
java('for (int i = 1; i <= 10; i++) {\n  if (i == 2) continue;\n  if (i > '+n+') break;\n  System.out.println(i);\n}'),
cpp('for (int i = 1; i <= 10; i++) {\n  if (i == 2) continue;\n  if (i > '+n+') break;\n  cout << i << endl;\n}'),
'for i in range(1, 11):\n    if i == 2:\n        continue\n    if i > '+n+':\n        break\n    print(i)'],n=>Array.from({length:n},(_,i)=>i+1).filter(x=>x!==2).join('\n')),
make('7',5,'Class, Object & Constructors','A constructor initializes the object’s state.',['Define class and constructor','Create object','Display object value'],n=>[
java('Box b = new Box('+n+');\nSystem.out.println(b.value);','class Box {\n  int value;\n  Box(int v) { value = v; }\n}'),
cpp('Box b('+n+');\ncout << b.value << endl;','class Box {\npublic:\n  int value;\n  Box(int v) : value(v) {}\n};'),
'class Box:\n    def __init__(self, v):\n        self.value = v\nb = Box('+n+')\nprint(b.value)'],n=>line(n)),
...(['Public','Private','Protected'] as const).map((access,k)=>make('8'+['A','B','C'][k],5,'Access Specifiers – '+access,k===0?'Public data can be accessed from outside.':k===1?'Java/C++ private restricts direct access; Python __name uses name mangling, not strict privacy.':'Protected supports subclass access; Python _name is a convention, not enforced.',['Define '+access.toLowerCase()+' member','Access through '+(k===0?'object':k===1?'getter':'subclass'),'Display value'],n=>[
java(k===0?'Box b = new Box();\nSystem.out.println(b.value);':k===1?'Box b = new Box();\nSystem.out.println(b.get());':'Child b = new Child();\nSystem.out.println(b.get());','class Box {\n  '+access.toLowerCase()+' int value = '+n+';'+(k===1?'\n  public int get() { return value; }':'')+'\n}'+(k===2?'\nclass Child extends Box {\n  public int get() { return value; }\n}':'')),
cpp(k===0?'Box b;\ncout << b.value << endl;':k===1?'Box b;\ncout << b.get() << endl;':'Child b;\ncout << b.get() << endl;','class Box {\n'+access.toLowerCase()+':\n  int value = '+n+';'+(k===1?'\npublic:\n  int get() { return value; }':'')+'\n};'+(k===2?'\nclass Child : public Box {\npublic:\n  int get() { return value; }\n};':'')),
'class Box:\n    def __init__(self):\n        self.'+['value','__value','_value'][k]+' = '+n+(k===1?'\n    def get(self):\n        return self.__value':'')+(k===2?'\nclass Child(Box):\n    def get(self):\n        return self._value':'')+'\nb = '+(k===2?'Child':'Box')+'()\nprint(b.'+(k===0?'value':'get()')+')'],n=>line(n))),
make('9',6,'Inheritance & Method Overriding','The child class overrides an inherited method. C++ uses virtual dispatch.',['Define parent method','Override method in child','Call overridden method'],n=>[
java('Parent p = new Child();\nSystem.out.println(p.value());','class Parent {\n  int value() { return 1; }\n}\nclass Child extends Parent {\n  @Override int value() { return '+n+'; }\n}'),
cpp('Child c;\nParent& p = c;\ncout << p.value() << endl;','class Parent {\npublic:\n  virtual int value() { return 1; }\n};\nclass Child : public Parent {\npublic:\n  int value() override { return '+n+'; }\n};'),
'class Parent:\n    def value(self):\n        return 1\nclass Child(Parent):\n    def value(self):\n        return '+n+'\np = Child()\nprint(p.value())'],n=>line(n)),
make('10',7,'Method Overloading','Java/C++ overload methods by parameter list. Python uses a default argument for equivalent behavior.',['Define one- and two-argument behavior','Call both forms','Display results'],n=>[
java('Calc c = new Calc();\nSystem.out.println(c.add('+n+'));\nSystem.out.println(c.add('+n+', 2));','class Calc {\n  int add(int a) { return a; }\n  int add(int a, int b) { return a+b; }\n}'),
cpp('Calc c;\ncout << c.add('+n+') << endl;\ncout << c.add('+n+', 2) << endl;','class Calc {\npublic:\n  int add(int a) { return a; }\n  int add(int a, int b) { return a+b; }\n};'),
'class Calc:\n    def add(self, a, b=0):\n        return a+b\nc = Calc()\nprint(c.add('+n+'))\nprint(c.add('+n+', 2))'],n=>[n,n+2].join('\n')),
make('11',8,'Abstract Classes & Interfaces','Java uses an interface and abstract class; C++ uses pure virtual methods; Python uses ABC.',['Declare abstract contract','Implement concrete method','Create object and call method'],n=>[
java('Shape s = new Square();\nSystem.out.println(s.area());','interface Measurable { int area(); }\nabstract class Shape implements Measurable {}\nclass Square extends Shape {\n  public int area() { return '+n+' * '+n+'; }\n}'),
cpp('Square s;\nShape& shape = s;\ncout << shape.area() << endl;','class Shape {\npublic:\n  virtual int area() = 0;\n};\nclass Square : public Shape {\npublic:\n  int area() override { return '+n+' * '+n+'; }\n};'),
'from abc import ABC, abstractmethod\nclass Shape(ABC):\n    @abstractmethod\n    def area(self):\n        pass\nclass Square(Shape):\n    def area(self):\n        return '+n+' * '+n+'\ns = Square()\nprint(s.area())'],n=>line(n*n)),
make('12',8,'This & Super Keywords','Java uses this and super; C++ uses this and Base::; Python uses self and super().',['Initialize parent value','Access current object and parent','Display combined value'],n=>[
java('Child c = new Child('+n+');\nSystem.out.println(c.total());','class Parent {\n  int base() { return 2; }\n}\nclass Child extends Parent {\n  int value;\n  Child(int value) { this.value = value; }\n  int total() { return this.value + super.base(); }\n}'),
cpp('Child c('+n+');\ncout << c.total() << endl;','class Parent {\npublic:\n  int base() { return 2; }\n};\nclass Child : public Parent {\n  int value;\npublic:\n  Child(int value) { this->value = value; }\n  int total() { return this->value + Parent::base(); }\n};'),
'class Parent:\n    def base(self):\n        return 2\nclass Child(Parent):\n    def __init__(self, value):\n        self.value = value\n    def total(self):\n        return self.value + super().base()\nc = Child('+n+')\nprint(c.total())'],n=>line(n+2)),
make('13A',9,'1D Array','Traverse a one-dimensional array (list in Python) and calculate its sum.',['Initialize array','Accumulate elements','Display sum'],n=>[
java('int[] values = {1, 2, '+n+'};\nint sum = 0;\nfor (int x : values) sum += x;\nSystem.out.println(sum);'),
cpp('int values[] = {1, 2, '+n+'};\nint sum = 0;\nfor (int x : values) sum += x;\ncout << sum << endl;'),
'values = [1, 2, '+n+']\ntotal = 0\nfor x in values:\n    total += x\nprint(total)'],n=>line(n+3)),
make('13B',9,'Matrix Multiplication','Multiply two 2×2 matrices with nested loops.',['Initialize matrices A and B','Multiply rows by columns','Display result matrix'],n=>[
java('int[][] a = {{1, 2}, {'+n+', 4}};\nint[][] b = {{2, 1}, {1, 2}};\nint[][] c = new int[2][2];\nfor (int i=0; i<2; i++)\n  for (int j=0; j<2; j++) {\n    for (int k=0; k<2; k++) c[i][j] += a[i][k]*b[k][j];\n  }\nfor (int[] row : c) System.out.println(row[0]+" "+row[1]);'),
cpp('int a[2][2] = {{1, 2}, {'+n+', 4}};\nint b[2][2] = {{2, 1}, {1, 2}};\nint c[2][2] = {};\nfor (int i=0; i<2; i++)\n  for (int j=0; j<2; j++) {\n    for (int k=0; k<2; k++) c[i][j] += a[i][k]*b[k][j];\n  }\nfor (auto& row : c) cout << row[0] << " " << row[1] << endl;'),
'a = [[1, 2], ['+n+', 4]]\nb = [[2, 1], [1, 2]]\nc = [[0, 0], [0, 0]]\nfor i in range(2):\n    for j in range(2):\n        for k in range(2):\n            c[i][j] += a[i][k]*b[k][j]\nfor row in c:\n    print(*row)'],n=>'4 5\n'+(2*n+4)+' '+(n+8)),
make('14A',10,'String Class','Find the length of a string in Java, C++ and Python.',['Create string','Find string length','Display length'],n=>[
java('String text = "'+(n===3?'Lab':'Hello')+'";\nSystem.out.println(text.length());'),
cpp('string text = "'+(n===3?'Lab':'Hello')+'";\ncout << text.length() << endl;'),
'text = "'+(n===3?'Lab':'Hello')+'"\nprint(len(text))'],n=>line(n)),
...(['StringBuffer','StringBuilder'] as const).map((name,k)=>make('14'+['B','C'][k],10,name+' Class','Java '+name+' supports mutable text'+(k===0?' with synchronized methods':' without synchronization')+'. C++ uses std::string append; Python joins a list of fragments.',['Create text builder','Append text','Display result'],n=>[
java(name+' text = new '+name+'("Lab");\ntext.append(" '+n+'");\nSystem.out.println(text);'),
cpp('string text = "Lab";\ntext.append(" '+n+'");\ncout << text << endl;'),
'parts = ["Lab"]\nparts.append(" '+n+'")\nprint("".join(parts))'],n=>'Lab '+n))
]
