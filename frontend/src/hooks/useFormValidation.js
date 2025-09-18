import { useState, useEffect } from 'react'

export function useFormValidation(initialValues, schema) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [isValid, setIsValid] = useState(false)

  const validate = async (values) => {
    try {
      await schema.validate(values, { abortEarly: false })
      setErrors({})
      setIsValid(true)
    } catch (err) {
      const newErrors = {}
      err.inner.forEach(error => {
        newErrors[error.path] = error.message
      })
      setErrors(newErrors)
      setIsValid(false)
    }
  }

  useEffect(() => {
    validate(values)
  }, [values])

  const handleChange = (field) => (e) => {
    setValues({ ...values, [field]: e.target.value })
  }

  const reset = () => {
    setValues(initialValues)
    setErrors({})
    setIsValid(false)
  }

  return { 
    values, 
    errors, 
    isValid, 
    setValues, 
    handleChange, 
    reset 
  }
}
