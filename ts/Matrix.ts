interface IMatrix{
 rows: number;
 cols: number;
 setValue(r: number, c: number, v: number): void;
}

class Matrix implements IMatrix{
  rows: number;
  cols: number;
  data: number[][];

  constructor(rows:number,cols:number){
 
    this.rows=rows;
    this.cols=cols;
    this.data=Array.from({length:rows}, () => Array(cols).fill(0));
  }

  setValue(r: number, c: number, v: number): void{
      this.data[r][c] = v;
   }


  fillRandomMatrix():void{
       for (let i = 0; i < this.rows; i++) {
         for (let j = 0; j < this.cols; j++) {
           const v = Math.floor(Math.random() * 41) - 20;
           this.setValue(i, j, v);
         } 
       }
       
     }

   fillZeroMatrix(): void {
        for (let i = 0; i < this.rows; i++) {
         for (let j = 0; j < this.cols; j++) {
           this.setValue(i, j, 0);
          }
        }
        
      }

    fillIdentityMatrix(): void {
        if (this.rows !== this.cols) {
        throw new Error('単位行列は正方行列(行=列)でのみ作れます');
      }
        for (let i = 0; i < this.rows; i++) {
         for (let j = 0; j < this.cols; j++) {
          this.setValue(i, j, i === j ? 1 : 0);
          }
        }
  
       }

    add(other: Matrix): Matrix {
    if (this.rows !== other.rows || this.cols !== other.cols) {
      throw new Error('サイズが一致しません');
    }
    const result = new Matrix(this.rows, this.cols);
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        result.data[i][j] = this.data[i][j] + other.data[i][j];
      }
     }
     return result;
   }

    subtract(other: Matrix): Matrix {
      if (this.rows !== other.rows || this.cols !== other.cols) {
        throw new Error('サイズが一致しません');
     }
    const result = new Matrix(this.rows, this.cols);
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        result.data[i][j] = this.data[i][j] - other.data[i][j];
      }
    }
     return result;
    }

    multiply(other: Matrix): Matrix {
      if (this.cols !== other.rows) {
        throw new Error('A の列数と B の行数が一致しません');
      }
    const result = new Matrix(this.rows, other.cols);
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < other.cols; j++) {
        let sum = 0;
        for (let k = 0; k < this.cols; k++) {
          sum += this.data[i][k] * other.data[k][j];
        }
        result.data[i][j] = sum;
      }
     }
      return result;
    }

    scalarMult(k: number): Matrix {
      const result = new Matrix(this.rows, this.cols);
      for (let i = 0; i < this.rows; i++) {
        for (let j = 0; j < this.cols; j++) {
          result.data[i][j] = k * this.data[i][j];
      }
    }
      return result;
    }

  transpose(): Matrix {
    const result = new Matrix(this.cols, this.rows);
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        result.data[j][i] = this.data[i][j];
      }
    }
    return result;
  }



} 


class MatrixUI{

      matrix: Matrix;       
      gridID: string;
      rowsInputID: string;
      colsInputID: string;

      constructor(matrix: Matrix, gridID: string, rowsInputID: string, colsInputID: string) {
         this.matrix = matrix;
         this.gridID = gridID;
         this.rowsInputID = rowsInputID;
         this.colsInputID = colsInputID;
       }

      setMatrix():void{
 
       const rowsA = document.getElementById('rows-a') as HTMLInputElement;
       this.matrix.rows = parseInt(rowsA.value, 10);
       const colsA = document.getElementById('cols-a') as HTMLInputElement;
       this.matrix.cols = parseInt(colsA.value, 10);
       }

      buildGrid():void{

       const grid = document.getElementById(this.gridID)!;

       grid.innerHTML = '';
       grid.style.gridTemplateColumns = `repeat(${this.matrix.cols}, minmax(50px, 1fr))`;

       
         for (let i = 0; i < this.matrix.rows; i++) {
           for (let j = 0; j < this.matrix.cols; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
      
            const input = document.createElement('input');
            input.type = 'number';
            input.placeholder = '0';
            input.dataset.row = String(i);
            input.dataset.col = String(j);
      


            input.addEventListener('input',()=>{
                const v = parseInt(input.value,10) ||0;
                this.matrix.setValue(i,j,v);
            });

            cell.appendChild(input);
            grid.appendChild(cell);
        }
       }
     }

  
   selectMatrix():void{
        
     const rowsA = document.getElementById(this.rowsInputID) as HTMLInputElement;
     const colsA = document.getElementById(this.colsInputID) as HTMLInputElement;

     rowsA.addEventListener('change', () => {
        this.setMatrix();
        this.buildGrid();

    });

     colsA.addEventListener('change', () =>{
        this.setMatrix();
        this.buildGrid();
      });  

     }

     private updateInputs(): void{
   
        const grid = document.getElementById(this.gridID)!;
        const inputs = grid.querySelectorAll<HTMLInputElement>('input');
        inputs.forEach(input => {
            const r = parseInt(input.dataset.rows!,10);
            const c = parseInt(input.dataset.cols!,10);

            input.value=String(this.matrix.data[r][c]);

        });
     }


     bindButtons(suffix: string):void{
  
        document.getElementById('btn-random-${suffix}')!.addEventListener('click',()=>{
            this.matrix.fillRandomMatrix(); 
            this.updateInputs();
        });

        document.getElementById('btn-zero-${suffix}')!.addEventListener('click',()=>{
            
            this.matrix.fillZeroMatrix();
            this.updateInputs();
        });

        document.getElementById('btn-identity-${suffix}')!.addEventListener('click',()=>{
            
           try{
            this.matrix.fillIdentityMatrix();
            this.updateInputs();
           }
           catch(e){
            alert((e as Error).message);
           }
        });

     }
}


class ResultDisplay{

 private container: HTMLElement;

 constructor(containerId:string){
    this.container = document.getElementById(containerId)!;
 }

 show(result: Matrix,operationLabel: string):void{
 
    this.container.innerHTML = '';
    const label = document.createElement('div');
    label.className = 'result-label';
    label.textContent = `${operationLabel} = result [${result.rows}×${result.cols}]`;
    this.container.appendChild(label);
    const matrixEl = this.createMatrixHTML(result);
    this.container.appendChild(matrixEl);
  }

  showScalar(value: number,operationLabel: string):void{
  
     this.container.innerHTML = '';
     const label = document.createElement('div');
     label.className = 'result-label';
     label.textContent = ' ${operationlabel}= ${value}';
     this.container.appendChild(label);

  }

  showError(message: string): void{
  
    this.container.innerHTML = '';
    const errorEl = document.createElement('div');
    errorEl.className = 'result-error';
    errorEl.textContent = message;
    this.container.appendChild(errorEl);

  }

   private createMatrixHTML(matrix: Matrix): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'matrix-display';
    
    wrapper.style.display = 'grid';
    wrapper.style.gridTemplateColumns = `repeat(${matrix.cols}, 1fr)`;

    for (let i = 0; i < matrix.rows; i++) {
      for (let j = 0; j < matrix.cols; j++) {
        const cell = document.createElement('div');
        cell.className = 'matrix-cell';
        cell.textContent = String(matrix.data[i][j]);
        wrapper.appendChild(cell);
      }
    }
    return wrapper;
   }
  }


class Calculator{

    matrixA: Matrix;
    matrixB: Matrix;
    display: ResultDisplay;

    constructor(matrixA: Matrix, matrixB: Matrix, display: ResultDisplay) {
      this.matrixA = matrixA;
      this.matrixB = matrixB;
      this.display = display;
    }


  

 








}