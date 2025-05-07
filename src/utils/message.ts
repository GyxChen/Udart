import { ElMessage } from 'element-plus'
export default {
  success(msg:string){
    ElMessage({
      message: msg,
      type: 'success',
    })
  },
  error(msg:string){
    ElMessage({
      message: msg,
      type: 'error',
    })
  },
  warn(msg:string){
    ElMessage({
      message: msg,
      type: 'warning',
    })
  }
}